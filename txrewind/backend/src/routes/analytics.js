import express from 'express';
import Simulation from '../models/Simulation.js';

const router = express.Router();

router.get('/stats/:address', async (req, res, next) => {
  try {
    const { address } = req.params;

    let stats;
    
    try {
      stats = await Simulation.aggregate([
        {
          $match: { fromAddress: address.toLowerCase() }
        },
        {
          $group: {
            _id: null,
            totalSimulations: { $sum: 1 },
            successfulSimulations: {
              $sum: { $cond: ['$simulationResult.success', 1, 0] }
            },
            failedSimulations: {
              $sum: { $cond: ['$simulationResult.success', 0, 1] }
            },
            totalGasSaved: { $sum: { $toDouble: '$gasSaved' } }
          }
        }
      ]);
    } catch (dbError) {
      console.log('Database query failed, returning demo stats:', dbError.message);
      stats = [];
    }

    const result = stats[0] || {
      totalSimulations: 0,
      successfulSimulations: 0,
      failedSimulations: 0,
      totalGasSaved: 0
    };

    const successRate = result.totalSimulations > 0 
      ? (result.successfulSimulations / result.totalSimulations * 100).toFixed(2)
      : 0;

    res.json({
      success: true,
      stats: {
        ...result,
        successRate: parseFloat(successRate)
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/errors/top', async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;

    const topErrors = await Simulation.aggregate([
      {
        $match: { 'simulationResult.success': false }
      },
      {
        $group: {
          _id: '$simulationResult.error',
          count: { $sum: 1 },
          examples: {
            $push: {
              from: '$fromAddress',
              to: '$toAddress',
              timestamp: '$timestamp'
            }
          }
        }
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: parseInt(limit)
      },
      {
        $project: {
          error: '$_id',
          count: 1,
          examples: { $slice: ['$examples', 3] },
          _id: 0
        }
      }
    ]);

    res.json({
      success: true,
      topErrors
    });
  } catch (error) {
    next(error);
  }
});

export default router;

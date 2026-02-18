import express from 'express';
import { simulateTransaction } from '../services/simulator.js';
import { analyzeError } from '../services/aiAnalyzer.js';
import Simulation from '../models/Simulation.js';

const router = express.Router();

router.post('/simulate', async (req, res, next) => {
  try {
    const { from, to, value, data, chainId, gasLimit } = req.body;

    if (!from || !to || !data || !chainId) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: from, to, data, chainId'
      });
    }

    const simulationResult = await simulateTransaction({
      from,
      to,
      value: value || '0',
      data,
      chainId,
      gasLimit
    });

    let aiAnalysis = null;
    if (!simulationResult.success && simulationResult.error) {
      aiAnalysis = await analyzeError({
        error: simulationResult.error,
        revertReason: simulationResult.revertReason,
        from,
        to,
        data,
        chainId
      });
    }

    try {
      const simulation = new Simulation({
        fromAddress: from,
        toAddress: to,
        value: value || '0',
        data,
        chainId,
        gasLimit,
        simulationResult,
        aiAnalysis,
        gasSaved: simulationResult.success ? '0' : simulationResult.gasUsed || '0'
      });

      await simulation.save();

      res.json({
        success: true,
        simulationId: simulation._id,
        result: simulationResult,
        aiAnalysis
      });
    } catch (dbError) {
      console.log('Database save failed, returning without persistence:', dbError.message);
      res.json({
        success: true,
        simulationId: 'demo-mode',
        result: simulationResult,
        aiAnalysis
      });
    }
  } catch (error) {
    next(error);
  }
});

router.get('/history/:address', async (req, res, next) => {
  try {
    const { address } = req.params;
    const { limit = 50, skip = 0 } = req.query;

    const simulations = await Simulation.find({
      fromAddress: address.toLowerCase()
    })
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .select('-__v');

    const totalCount = await Simulation.countDocuments({
      fromAddress: address.toLowerCase()
    });

    res.json({
      success: true,
      data: simulations,
      pagination: {
        total: totalCount,
        limit: parseInt(limit),
        skip: parseInt(skip)
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;

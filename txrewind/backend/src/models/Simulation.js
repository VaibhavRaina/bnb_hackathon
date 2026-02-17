import mongoose from 'mongoose';

const simulationSchema = new mongoose.Schema({
  transactionHash: {
    type: String,
    sparse: true
  },
  fromAddress: {
    type: String,
    required: true,
    lowercase: true
  },
  toAddress: {
    type: String,
    required: true,
    lowercase: true
  },
  value: {
    type: String,
    default: '0'
  },
  data: {
    type: String,
    required: true
  },
  gasLimit: {
    type: String
  },
  chainId: {
    type: Number,
    required: true
  },
  simulationResult: {
    success: {
      type: Boolean,
      required: true
    },
    gasUsed: String,
    error: String,
    revertReason: String
  },
  aiAnalysis: {
    explanation: String,
    suggestion: String,
    fixedTransaction: mongoose.Schema.Types.Mixed,
    confidence: Number
  },
  gasSaved: {
    type: String,
    default: '0'
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

simulationSchema.index({ fromAddress: 1, timestamp: -1 });
simulationSchema.index({ chainId: 1 });
simulationSchema.index({ 'simulationResult.success': 1 });

export default mongoose.model('Simulation', simulationSchema);

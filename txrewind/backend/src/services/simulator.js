import { ethers } from 'ethers';
import dotenv from 'dotenv';

dotenv.config();

const getRpcUrl = (chainId) => {
  const rpcUrls = {
    56: process.env.BSC_RPC_URL,
    97: process.env.BSC_TESTNET_RPC_URL,
    204: process.env.OPBNB_RPC_URL,
    5611: process.env.OPBNB_TESTNET_RPC_URL,
    31337: process.env.LOCAL_RPC_URL
  };

  const url = rpcUrls[chainId];
  if (!url) {
    throw new Error(`Unsupported chainId: ${chainId}`);
  }
  return url;
};

export const simulateTransaction = async ({ from, to, value, data, chainId, gasLimit }) => {
  try {
    const rpcUrl = getRpcUrl(chainId);
    const provider = new ethers.JsonRpcProvider(rpcUrl);

    const transaction = {
      from,
      to,
      value: value || '0',
      data,
      ...(gasLimit && { gasLimit })
    };

    const estimatedGas = await provider.estimateGas(transaction);

    const result = await provider.call(transaction);

    return {
      success: true,
      gasUsed: estimatedGas.toString(),
      result,
      error: null,
      revertReason: null
    };
  } catch (error) {
    let revertReason = null;
    let errorMessage = error.message;

    if (error.data) {
      try {
        const reason = ethers.toUtf8String('0x' + error.data.slice(138));
        revertReason = reason;
      } catch (e) {
        revertReason = error.data;
      }
    }

    if (error.reason) {
      revertReason = error.reason;
    }

    return {
      success: false,
      gasUsed: null,
      result: null,
      error: errorMessage,
      revertReason
    };
  }
};

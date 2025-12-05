import { z } from 'zod';
import { createStep, createWorkflow } from '@mastra/core';

const shareSchema = z.object({
  name: z.string(),
  age: z.number(),
  test: z.string(),
});

const setSteps = createStep({
  id: 'setSteps',
  inputSchema: z.object({}),
  outputSchema: z.object({}),
  stateSchema: shareSchema.pick({ name: true, test: true }),
  execute: async ({ state, setState, mastra, runId }) => {
    const logger = mastra.getLogger();
    logger.info('setSteps: Starting execution', { runId, currentState: state });
    
    try {
      const newState = { ...state, test: 'asdf' };
      setState(newState);
      logger.info('setSteps: State updated', { runId, newState });
      
      const result = {};
      logger.info('setSteps: Execution completed', { runId, result });
      return result;
    } catch (error) {
      logger.error('setSteps: Execution failed', { runId, error });
      throw error;
    }
  },
});

export const workflow2 = createWorkflow({
  id: 'workflow2',
  inputSchema: z.object({}),
  outputSchema: z.object({}),
  stateSchema: shareSchema.pick({ name: true, test: true }),
}).then(setSteps).commit();

const step1 = createStep({
  id: 'step1',
  inputSchema: z.object({}),
  outputSchema: z.object({}),
  stateSchema: shareSchema,
  execute: async ({ state, setState, mastra, runId }) => {
    const logger = mastra.getLogger();
    logger.info('step1: Starting execution', { runId, currentState: state });
    
    try {
      const newState = { ...state, name: 'name', age: 18 };
      setState(newState);
      logger.info('step1: State updated', { runId, newState });
      
      const result = {};
      logger.info('step1: Execution completed', { runId, result });
      return result;
    } catch (error) {
      logger.error('step1: Execution failed', { runId, error });
      throw error;
    }
  },
});

const step2 = createStep({
  id: 'step2',
  inputSchema: z.object({}),
  outputSchema: shareSchema,
  stateSchema: shareSchema,
  execute: async ({ state,  mastra, runId }) => {
    const logger = mastra.getLogger();
    logger.info('step2: Starting execution', { runId, currentState: state });
    
    try {
      // Expected: { name: 'name', age: 18, test: 'asdf' }
      // Actual: {}
      logger.warn('step2: Checking state', { 
        runId, 
        expectedState: { name: 'name', age: 18, test: 'asdf' },
        actualState: state 
      });
      
      const result = state;
      logger.info('step2: Execution completed', { runId, result });
      return result;
    } catch (error) {
      logger.error('step2: Execution failed', { runId, error });
      throw error;
    }
  },
});

export const workflow1 = createWorkflow({
  id: 'workflow1',
  inputSchema: z.object({}),
  outputSchema: shareSchema,
  stateSchema: shareSchema,
}).parallel([step1, workflow2]).then(step2).commit();
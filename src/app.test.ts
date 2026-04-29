import express from 'express';
import { start } from './app';
import { API_PORT } from './config';

const listenSpy = jest.spyOn(express.application, 'listen');

beforeEach(() => {
  listenSpy.mockReset();
  listenSpy.mockImplementation(function (
    this: express.Application,
    _port: unknown,
    callback?: () => void
  ) {
    callback?.();
    return this as never;
  });
});

afterAll(() => {
  listenSpy.mockRestore();
});

describe('start()', () => {
  test('starts app on port', async () => {
    const app = await start();

    expect(app).toBeDefined();
    expect(listenSpy).toHaveBeenCalledTimes(1);
    expect(listenSpy).toHaveBeenCalledWith(API_PORT, expect.any(Function));
  });

  test('creates app without listening on port', async () => {
    const app = await start(false);

    expect(app).toBeDefined();
    expect(listenSpy).not.toHaveBeenCalled();
  });
});

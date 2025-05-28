// @ts-nocheck
module.exports = {
    launch: jest.fn(() => ({
      newPage: jest.fn().mockResolvedValue({
        goto: jest.fn(),
        pdf: jest.fn().mockResolvedValue(Buffer.from('mock-pdf')),
        close: jest.fn(),
      }),
      close: jest.fn(),
    })),
  };
  
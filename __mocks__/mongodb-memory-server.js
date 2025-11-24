class MongoMemoryServer {
  constructor() {
    this.uri = "mongodb://localhost/mock";
  }

  static async create() {
    return new MongoMemoryServer();
  }

  getUri() {
    return this.uri;
  }

  async stop() {
    // no-op for mock
  }
}

module.exports = { MongoMemoryServer };

/*
beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();

    await mongoose.connect(uri, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    });
});

afterEach(async () => {
    // Nettoyer toutes les collections après chaque test
    const collections = mongoose.connection.collections;

    for (const key in collections) {
        const collection = collections[key];
        await collection.deleteMany({});
    }
});*/
// @ts-nocheck


beforeEach(() => {
    jest.clearAllMocks();
});


beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => {}); // Ignore console.error
});

afterEach(() => {
    jest.restoreAllMocks(); // Restaurer le comportement normal après chaque test
});

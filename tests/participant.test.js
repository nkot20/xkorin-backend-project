describe('GET /:programId/preselected-with-projects', () => {
  let programId;
  let participantId;
  let projectId;

  beforeEach(async () => {
    // Create a test program
    const program = await Program.create({
      name: 'Test Program',
      description: 'Test Description'
    });
    programId = program._id;

    // Create a test project
    const project = await Project.create({
      name: 'Test Project',
      description: 'Test Project Description'
    });
    projectId = project._id;

    // Create a test participant
    const participant = await Participant.create({
      email: 'test@example.com',
      programId,
      status: ParticipantStatus.PRESELECTED,
      projects: [projectId]
    });
    participantId = participant._id;

    // Create a program project
    await ProgramProject.create({
      programId,
      projectId,
      initialIndex: { score: 80 },
      auditedIndex: { score: 85 },
      lastIndex: { score: 90 }
    });
  });

  afterEach(async () => {
    await Program.deleteMany({});
    await Participant.deleteMany({});
    await Project.deleteMany({});
    await ProgramProject.deleteMany({});
  });

  it('should return preselected participants with their projects and indices', async () => {
    const response = await request(app)
      .get(`/api/participants/${programId}/preselected-with-projects`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveLength(1);
    
    const participantData = response.body.data[0];
    expect(participantData.participant._id.toString()).toBe(participantId.toString());
    expect(participantData.participant.email).toBe('test@example.com');
    expect(participantData.participant.status).toBe(ParticipantStatus.PRESELECTED);
    
    expect(participantData.projects).toHaveLength(1);
    const projectData = participantData.projects[0];
    expect(projectData.project._id.toString()).toBe(projectId.toString());
    expect(projectData.indices.initial.score).toBe(80);
    expect(projectData.indices.audited.score).toBe(85);
    expect(projectData.indices.last.score).toBe(90);
  });

  it('should return 400 if programId is missing', async () => {
    const response = await request(app)
      .get('/api/participants/preselected-with-projects')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.code).toBe('MISSING_PROGRAM_ID');
  });

  it('should return 400 if programId is invalid', async () => {
    const response = await request(app)
      .get('/api/participants/invalid-id/preselected-with-projects')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.code).toBe('INVALID_PROGRAM_ID');
  });

  it('should return 404 if program not found', async () => {
    const nonExistentProgramId = new mongoose.Types.ObjectId();
    const response = await request(app)
      .get(`/api/participants/${nonExistentProgramId}/preselected-with-projects`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.code).toBe('PROGRAM_NOT_FOUND');
  });

  it('should return empty array if no preselected participants', async () => {
    await Participant.updateOne(
      { _id: participantId },
      { status: ParticipantStatus.PENDING }
    );

    const response = await request(app)
      .get(`/api/participants/${programId}/preselected-with-projects`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveLength(0);
  });
}); 
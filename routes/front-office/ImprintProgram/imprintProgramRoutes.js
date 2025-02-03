const express = require('express');
const router = express.Router();
const ImprintProgramController = require('../../../controllers/imprint-program.controller');

// Route to create a new program imprint
router.post('/', ImprintProgramController.createProgramImprint);

// Route to get participants and companies by program
router.get('/:programId/participants', ImprintProgramController.getParticipantsAndCompanies);

router.get('/:programId', ImprintProgramController.getProgramImprints);
module.exports = router;

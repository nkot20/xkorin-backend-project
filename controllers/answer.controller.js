const AnswerService = require("../services/AnswerService");


class AnswersController {

    async Create(req, res){
        try {
            const response = await AnswerService.create(req.body);
            res.status(201).json(response);
        } catch (error) {
            console.error('Error in create controller:', error.message);
            res.status(400).json({ message: error.message });
        }
    }
}

module.exports = new AnswersController();
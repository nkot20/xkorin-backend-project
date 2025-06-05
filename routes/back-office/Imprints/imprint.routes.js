const Joi = require("joi");
const express = require("express");
const validateSchema = require("../../../middlewares/validationSchema");
const router = express.Router();
const logger = require("../../../logger");
const authMiddleware = require("../../../middlewares/authenticate.middleware");
const asyncHandler = require("../../../middlewares/asyncHandler");
const ImprintRepository = require("../../../repositories/ImprintRepository");
const imprintCrudController = require("../../../controllers/ImprintCrudController");

const imprintCreateSchema = Joi.object({
  name: Joi.string().required(),
  color: Joi.string().required(),
  preambule: Joi.string().optional(),
  number: Joi.number().optional(),
  isAddedForAnInstitution: Joi.boolean().required(),
  institutionId: Joi.string().when("isAddedForAnInstitution", {
    is: true,
    then: Joi.required(),
    otherwise: Joi.optional(),
  }),
});

const imprintUpdateSchema = Joi.object({
  name: Joi.string().optional(),
  color: Joi.string().optional(),
  number: Joi.number().optional(),
  preambule: Joi.string().optional(),
  isAddedForAnInstitution: Joi.boolean().optional(),
  institutionId: Joi.string().optional(),
});

router.get(
  "/tree",
  asyncHandler(async (req, res) => {
    const response = await ImprintRepository.getFootprintVariableTree();
    res.status(200).send(response);
  })
);

router.post(
  "/",
  validateSchema(imprintCreateSchema),
  asyncHandler(imprintCrudController.createImprint.bind(imprintCrudController))
);

router.get(
  "/",
  asyncHandler(imprintCrudController.getAllImprints.bind(imprintCrudController))
);

router.get(
  "/:id",
  asyncHandler(imprintCrudController.getImprintById.bind(imprintCrudController))
);

router.put(
  "/:id",
  validateSchema(imprintUpdateSchema),
  asyncHandler(imprintCrudController.updateImprint.bind(imprintCrudController))
);

router.delete(
  "/:id",
  asyncHandler(imprintCrudController.deleteImprint.bind(imprintCrudController))
);

router.head(
  "/:id",
  asyncHandler(
    imprintCrudController.checkImprintExists.bind(imprintCrudController)
  )
);

module.exports = router;

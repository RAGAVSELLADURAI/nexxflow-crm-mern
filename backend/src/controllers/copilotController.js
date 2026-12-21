const { answerProductQuery } = require('../services/copilotService');

const askCopilot = async (req, res, next) => {
  try {
    const answer = await answerProductQuery({
      organizationId: req.user.organizationId,
      question: req.body.question,
    });

    res.json({
      success: true,
      data: {
        answer,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { askCopilot };

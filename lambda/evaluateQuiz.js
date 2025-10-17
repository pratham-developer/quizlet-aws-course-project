const AWS = require('aws-sdk');
const docClient = new AWS.DynamoDB.DocumentClient({ region: process.env.AWS_REGION || 'ap-south-1' });
const TABLE = process.env.QUIZ_TABLE || 'QuizTable';

exports.handler = async (event) => {
  try {
    // event: { quiz_id, answers: { "q1": "optA", ... } }
    const { quiz_id, answers } = event;

    const params = { TableName: TABLE, Key: { quiz_id } };
    const data = await docClient.get(params).promise();
    if (!data.Item) {
      return { statusCode: 404, error: 'Quiz not found' };
    }
    const quiz = data.Item;
    const questions = quiz.questions || [];

    let score = 0;
    const details = [];
    questions.forEach(q => {
      const given = answers[q.id] || null;
      const correct = q.correct_answer;
      const correctFlag = given !== null && given === correct;
      if (correctFlag) score++;
      details.push({ id: q.id, given, correct, correctFlag });
    });

    return { score, total: questions.length, details };
  } catch (err) {
    console.error(err);
    return { statusCode: 500, error: 'server error' };
  }
};

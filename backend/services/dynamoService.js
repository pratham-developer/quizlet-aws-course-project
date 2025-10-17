const AWS = require('aws-sdk');
const docClient = new AWS.DynamoDB.DocumentClient({ region: process.env.AWS_REGION || 'ap-south-1' });

const TABLE = process.env.QUIZ_TABLE || 'QuizTable';

// list quizzes (lightweight)
async function listQuizzes(){
  const params = {
    TableName: TABLE,
    ProjectionExpression: "quiz_id, title, description"
  };
  const data = await docClient.scan(params).promise();
  return data.Items || [];
}

async function getQuiz(quizId){
  const params = {
    TableName: TABLE,
    Key: { quiz_id: quizId }
  };
  const data = await docClient.get(params).promise();
  // store questions as array in item.questions
  if (!data.Item) throw new Error('Quiz not found');
  return data.Item;
}

module.exports = { listQuizzes, getQuiz };

async function putQuiz(item){
  await docClient.put({ TableName: TABLE, Item: item }).promise();
}

async function deleteQuiz(quizId){
  await docClient.delete({ TableName: TABLE, Key: { quiz_id: quizId } }).promise();
}

module.exports = { listQuizzes, getQuiz, putQuiz, deleteQuiz };


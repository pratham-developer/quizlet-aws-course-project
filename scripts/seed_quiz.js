// run with: node seed_quiz.js
const AWS = require('aws-sdk');
const docClient = new AWS.DynamoDB.DocumentClient({ region: process.env.AWS_REGION || 'ap-south-1' });

const TABLE = process.env.QUIZ_TABLE || 'QuizTable';

async function seed() {
  const item = {
    quiz_id: 'cloud-101',
    title: 'Cloud Basics',
    description: 'Simple cloud computing quiz',
    questions: [
      { id: 'q1', question: 'What is AWS?', options: ['Cloud provider', 'Operating System', 'Database'], correct_answer: 'Cloud provider' },
      { id: 'q2', question: 'What is AWS Lambda?', options: ['Database', 'Compute service', 'Storage'], correct_answer: 'Compute service' },
      { id: 'q3', question: 'DynamoDB is a?', options: ['Relational DB', 'NoSQL DB', 'Cache'], correct_answer: 'NoSQL DB' }
    ]
  };

  const params = { TableName: TABLE, Item: item };
  await docClient.put(params).promise();
  console.log('Seeded quiz', item.quiz_id);
}

seed().catch(console.error);

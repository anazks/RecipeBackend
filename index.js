const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const db = require('./Config/Db');
const userModel = require('./models/userModel');
const Items  = require('./models/Items');
dotenv.config(); // Load .env variables

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(cors());

// Connect to DB
const connection = async () => {
  try {
    await db();
    console.log('✅ Database connected successfully');
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    process.exit(1);
  }
};
connection();

// Initialize Gemini Model
const genAI = new GoogleGenerativeAI("AIzaSyDX-ZlUY-ISO6dBysdYsEZtEUs4K7LXxGI"); // Ensure .env has API_KEY=
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

// Routes
app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.post('/api/UserReg', async (req, res) => {
try {
  let response = await userModel.create(req.body)
  res.json({
    message:"Registration successfull",
    success:true,
    data:response
  })
} catch (error) {
  console.log(error)
  res.json({
    message:"Registration Failed",
    success:false
  })
}
});

app.post('/api/UserLogin', async (req, res) => {
  try {
    let response = await userModel.find({email:req.body.email,password:req.body.password})
      if(response.length>0){
          res.json({
            message:"login successfull",
            data:response
          })
      }
  } catch (error) {
    res.json({
            message:"login successfull",
            data:error
          })
  }
});
app.post('/api/addItems',async(req,res)=>{
  try {
    let response = await Items.create(req.body)
       res.json({
            message:"Item Updated Successfully",
            data:response
          })
  } catch (error) {
    res.json({
            message:"Errorr Updating Items",
            data:error
          })
  }
})

app.get('/api/getMyItems',async(req,res)=>{
  try {
    let response = await Items.find({userId:req.params._id})
  } catch (error) {
    
  }
})

const videoList = [
  {
    title: '12 Easy Food Recipes To Make At Home',
    url: 'https://www.youtube.com/watch?v=u54aQPzwbWc'
  },
  {
    title: 'Learn to Cook in 10 Easy Recipes | NYT Cooking',
    url: 'https://www.youtube.com/watch?v=a4uU7UZRkUc'
  }
];
//let items = []
// sugst me a best breakfast by using this items, [items]
app.post('/api/Recipe', async (req, res) => {
  try {
    const { prompt } = req.body;
    console.log('Prompt:', prompt);

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = await response.text();

    res.json({
      message: 'Recipe API',
      status: 'success',
      result: {
        text,
        videos: videoList
      },
    });
  } catch (err) {
    console.error('Gemini Error:', err);
    res.status(500).json({
      message: 'Error generating content',
      status: 'error',
    });
  }
});


// Start Server
app.listen(port, () => {
  console.log(`🚀 Server running on http://localhost:${port}`);
});

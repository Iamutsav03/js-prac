const express = require('express');

const { Userprofile, loginUser, registerUser } = require('../controllers/user.controller');
const authMiddleware = require('../middlewares/auth.middleware'); 
const router = express.Router();

router.post('/login' , loginUser);
router.post('/register' , registerUser);
router.get('/profile/:id' ,authMiddleware, Userprofile);

module.exports = router;
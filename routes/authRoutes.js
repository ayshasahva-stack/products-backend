import express from 'express';
import { 
    signup, 
    verifyOtp, 
    login, 
    forgotPassword, 
    resetPassword, 
    twoStepLogin, 
    twoStepVerify, } from '../controllers/authController.js';

const router = express.Router()



router.post('/signup', signup)
router.post("/verify", verifyOtp);
router.post("/login", login)
router.post("/forgot-password", forgotPassword)
router.post('/reset-password', resetPassword)
router.post('/2-steplogin', twoStepLogin)
router.post('/2-stepverify', twoStepVerify)

export default router
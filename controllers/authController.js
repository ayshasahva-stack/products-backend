import User from "../models/User.js";
import bcrypt from 'bcrypt'
import transporter from "../config/mail.js";
import crypto from 'crypto'
import twilioClient from '../config/twilio.js'
import jwt from 'jsonwebtoken'

const genarateOtp = () => {
    const otp = Math.floor(100000 + Math.random() * 900000)
    return otp
}

export const signup = async (req, res) => {
    try {
        const { name, email, password, phone } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ message: "all fields are required" })

        }

        const userExist = await User.findOne({ email })
        if (userExist) {
            return res.status(409).json({ message: "user already exist" })
        }

        const otp = genarateOtp()

        const hashedPassword = await bcrypt.hash(password, 10)
        const newUser = new User({
            name,
            email,
            phone,
            password: hashedPassword,
            otp
        })
        await newUser.save()
        await transporter.sendMail({
            from: process.env.EMAIL,
            to: email,
            subject: "verify your account",
            text: `your otp is : ${otp}`
        })
        

        res.status(201).json({ message: "user signup successfully, please verify your email account" })

    }
    catch (error) {

        console.error("internal server error", error)
        res.status(500).json({ message: "internal server error" })
    }
}

export const verifyOtp = async (req, res) => {
    try {

        const { otp, email } = req.body
        if (!otp || !email) {
            return res.status(401).json({ message: "invalid otp" });

        }

        const user = await User.findOne({ email })
        if (!user) {
            return res.status(401).json({ message: 'invalid otp' })
        }

        if (user.isVerified) {
            return res.status(400).json({ message: 'user already verified' })
        }
        if (user.otp !== otp) {
            return res.status(400).json({ message: 'invalid otp' })
        }

        user.isVerified = true
        user.otp = null
        await user.save();

        res.status(200).json({ message: "user verified" })

    }
    catch (error) {
        console.log("internal server error", error)
        res.status(500).json({ message: "internal server error" })

    }
}

export const login = async (req, res) => {
    try {

        const { email, password } = req.body
        if (!email || !password) {
            return res.status(400).json({ message: "all fields are required" })
        }
        const user = await User.findOne({ email })
        if (!user) {
            return res.status(401).json({ message: 'invalid credential' })
        }

        if (!user.isVerified) {
            return res.status(403).json({ message: "please verify your account" })
        }
        const passwordMatch = await bcrypt.compare(password, user.password)
        if (!passwordMatch) {
            return res.status(401).json({ message: "password error" })
        }

        // token generation

        const token = jwt.sign(
            { userid: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        )

        console.log(token);
        


        res.status(200).json({ message: "login success", token })

    } catch (error) {
        console.log("login error", error);
        res.status(500).json({ message: "internal server error" })

    }
}

const newOtp = () => {
    const otp = crypto.randomInt(0, 1000000).toString()
    return otp
}
export const forgotPassword = async (req, res) => {

    try {

        const { email } = req.body
        if (!email) {
            return res.status(400).json({ message: "email field are required" })
        }

        const user = await User.findOne({ email })
        if (!user) {
            return res.status(404).json({ message: "user not found" })
        }

        const otp = newOtp();
        const otpExpire = Date.now() + 10 * 60 * 1000
        const hashedOtp = await bcrypt.hash(otp, 10)
        user.otp = hashedOtp;
        user.otpExpire = otpExpire;
        await user.save();

        await transporter.sendMail({
            from: process.env.EMAIL,
            to: email,
            subject: "forgot password",
            text: `your otp is : ${otp}`
        })

        res.status(200).json({ message: "otp send your email" })


    } catch (error) {
        console.log("forgot password error", error);
        res.status(500).json({ message: "internal server error" })

    }

}


export const resetPassword = async (req, res) => {

    try {

        const { otp, email, newPassword } = req.body

        if (!otp || !email || !newPassword) {
            return res.status(400).json({ message: "all fields are required" })

        }

        const user = await User.findOne({ email })
        if (!user) {
            return res.status(404).json({ message: "user not found" })
        }
        if (!user.otp || !user.otpExpire) {
            return res.status(400).json({ message: "please request a otp" })
        }

        if (Date.now() > user.otpExpire) {
            user.otp = null;
            user.otpExpire = null;
            await user.save()
            return res.status(400).json({ message: "otp expired , please request for an otp" })
        }

        const isOtpValid = await bcrypt.compare(otp, user.otp)
        if (!isOtpValid) {
            return res.status(400).json({ message: "invalid otp" })
        }

        user.password = await bcrypt.hash(newPassword, 10)
        user.otp = null;
        user.otpExpire = null;
        await user.save()
        res.status(200).json({ message: "reset successfully" })
    }

    catch (error) {
        console.log("reset password error", error);
        res.status(500).json({ message: "internal server error" })


    }

}

const resendOtp = () => {
    const otp = crypto.randomInt(0, 1000000).toString()
    return otp
}

export const twoStepLogin = async (req, res) => {

    try {
        const { email, password } = req.body
        if (!email || !password) {
            return res.status(400).json({ message: "email & password is required" })
        }
        const user = await User.findOne({ email })
        if (!user) {
            return res.status(404).json({ message: "invalid field" })
        }

        if (!user.isVerified) {
            return res.status(404).json({ message: "please verify user" })
        }

        const passwordMatch = await bcrypt.compare(password, user.password)
        if (!passwordMatch) {
            return res.status(401).json({ message: "invalid field" })
        }

        const otp = resendOtp();
        const hashedOtp = await bcrypt.hash(otp, 10)
        user.otp = hashedOtp;
        await user.save();
        await transporter.sendMail({
            from: process.env.EMAIL,
            to: email,
            subject: "2 step-verification otp ",
            text: `your otp is : ${otp}`
        })

        await twilioClient.message.create({
            body: `your login otp is ${otp}`,
            from: process.env.TWILIO_PHONE,
            to: user.phone
        })

        res.status(200).json({ message: "otp send to your email acccount" })

    } catch (error) {

        console.log("verification error", error);
        res.status(500).json({ message: "internal server error" })
    }
}
export const twoStepVerify = async (req, res) => {
    try {
        const { email, otp } = req.body

        if (!email || !otp) {
            return res.status(400).json({ message: "fields are required" })
        }
        const user = await User.findOne({ email })
        if (!user) {
            return res.status(404).json({ message: "invalid field" })
        }

        if (!user.isVerified) {
            return res.status(400).json({ message: "please verify user" })
        }

        const otpMatch = await bcrypt.compare(otp, user.otp)

        if (!otpMatch) {
            return res.status(404).json({ message: "invalid otp,please enter valid otp" })
        }
        await user.save()

        res.status(200).json({ message: "veification successfully" })

    } catch (error) {
        console.log("internal server error", error);
        res.status(500).json({ message: "internal server error" })

    }
}
import twilio from 'twilio'

const client=twilio(
    process.env.TWILIO_AUTH_TOKEN,
    process.env.TWILIO_ACC_SID
)
export default client
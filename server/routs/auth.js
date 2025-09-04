const router = require('express').Router()
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const {User,loginSchema} = require('../model/user');

//Post ==> /api/auth
router.post('/',async(req,res) => {
    //Input validate
    const{error,value} = loginSchema.validate(req.body);
    if(error) return res.status(400).send(error.details[0].message)
    //Find user email
        const user = await User.findOne({email: value.email.toLowerCase()})
        if(!user)res.status(401).send('Invalid email or password')
    //Check User password
    const ok = await bcrypt.compare(value.password,user.passwordHash)
        if(!ok)res.status(401).send('Invalid email or password')
    //Create jwt token
    const token = jwt.sign(
        {
            id: user._id,
            email: user.email,
            name: user.firstName
        },
        process.env.JWT_SECRET || "dev_secret_change_me",
        {expiresIn:process.env.JWT_EXPIRES_IN || '1h'}
    )
    //Return token + user info
    res.send({
        message: "Logged in Successfully",
        token,
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email
    })
})
module.exports = router;
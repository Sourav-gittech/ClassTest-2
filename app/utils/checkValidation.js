const JOI = require('joi');

const checkValidate = JOI.object({
    name: JOI.string().required(),
    email: JOI.string().email({ minDomainSegments: 2, tlds: { allow: ['com', 'net'] } }).required(),
    password: JOI.string().pattern(new RegExp('^[a-zA-Z0-9]{6,}$')).required(),
    bio: JOI.string().required()
})

module.exports = checkValidate;
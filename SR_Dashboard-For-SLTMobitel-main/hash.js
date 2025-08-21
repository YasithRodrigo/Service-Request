const bcrypt = require('bcrypt');
const password = '1qaz!QAZ';
bcrypt.hash(password, 10, (err, hash) => {
    if (err) console.error(err);
    console.log(hash);
});

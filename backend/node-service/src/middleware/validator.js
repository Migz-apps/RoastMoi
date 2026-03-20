const allowedDomains = ['gmail.com', 'protonmail.com', 'tuta.com', 'hey.com'];

exports.validateEmailBasics = (req, res, next) => {
    const email = req.body.email?.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email || !emailRegex.test(email)) {
        return res.status(400).json({ message: "Invalid email address." });
    }

    const domain = email.split('@')[1];
    if (!allowedDomains.includes(domain)) {
        return res.status(403).json({ 
            message: "The Arena only accepts Gmail, Protonmail, Tuta, or Hey." 
        });
    }
    next();
};
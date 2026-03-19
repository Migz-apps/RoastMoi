const sanitizeInput = (data) => {
    const sanitized = {};
    
    for (const key in data) {
        if (typeof data[key] === 'string') {
            // Trim whitespace and remove any potential script tags (basic)
            sanitized[key] = data[key].trim().replace(/<[^>]*>?/gm, '');
        } else {
            sanitized[key] = data[key];
        }
    }
    
    return sanitized;
};

module.exports = { sanitizeInput };
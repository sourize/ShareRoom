/**
 * Generate a random 6-character room code
 * Uses uppercase letters and numbers for readability
 */
export function generateRoomCode() {
    const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Excluded similar chars: I, O, 0, 1
    let code = '';

    for (let i = 0; i < 6; i++) {
        code += characters.charAt(Math.floor(Math.random() * characters.length));
    }

    return code;
}

/**
 * Validate room code format (6 alphanumeric characters)
 */
export function isValidRoomCode(code) {
    const pattern = /^[A-Z0-9]{6}$/;
    return pattern.test(code.toUpperCase());
}

/**
 * Format room code to uppercase (no dashes needed)
 */
export function formatRoomCode(code) {
    return code.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 6);
}

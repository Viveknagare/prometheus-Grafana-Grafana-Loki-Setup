function getRandomValue(array) {
    return array[Math.floor(Math.random() * array.length)];
}

function doSomeHeavyTask() {
    // Random number from 1 to 8
    const shouldThrowError = getRandomValue([1, 2, 3, 4, 5, 6, 7, 8]) === 8;

    if (shouldThrowError) { 
        const randomError = getRandomValue([
            "DB Payment Failure",
            "DB Server is Down",
            "Access Denied",
            "Not Found Error",
            "Invalid Request",
            "Internal Server Error",
            "Service Unavailable",
            "Gateway Timeout"
        ]);

        throw new Error(randomError);
    }

    return {
        success: true,
        message: "Task completed successfully."
    };
}

export default doSomeHeavyTask;
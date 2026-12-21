const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');

// Create an S3 client using credentials from .env
const s3Client = new S3Client({
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
});

// Uploads a file to S3 with public-read ACL and returns its public URL
async function uploadToS3({ fileName, fileContent, contentType = 'text/csv' }) {
    const bucketName = process.env.AWS_S3_BUCKET;
    const region = process.env.AWS_REGION;

    if (!bucketName || !region) {
        throw new Error('AWS_S3_BUCKET and AWS_REGION must be set in .env');
    }

    const command = new PutObjectCommand({
        Bucket: bucketName,
        Key: fileName,
        Body: fileContent,
        ContentType: contentType,
        ACL: 'public-read'
    });

    await s3Client.send(command);

    return `https://${bucketName}.s3.${region}.amazonaws.com/${fileName}`;
}

module.exports = {
    uploadToS3
};

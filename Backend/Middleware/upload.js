const multer = require("multer");
const cloudinary = require("../config/cloudinary");

// Keep Multer uploads compatible with Cloudinary SDK v2. The old
// multer-storage-cloudinary adapter only supports Cloudinary SDK v1.
const storage = {
    _handleFile(req, file, callback) {
        const isPdf = file.mimetype === "application/pdf";
        let callbackCalled = false;
        const done = (error, result) => {
            if (callbackCalled) return;
            callbackCalled = true;
            callback(error, result);
        };
        const options = {
            folder: "portfolio",
            resource_type: isPdf ? "raw" : "image",
        };

        if (isPdf) {
            options.public_id = "resume.pdf";
            options.overwrite = true;
            options.unique_filename = false;
            options.use_filename = false;
        }

        const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
            if (error) return done(error);
            return done(null, {
                filename: result.public_id,
                path: result.secure_url,
                size: result.bytes,
                resource_type: result.resource_type,
            });
        });

        file.stream.on("error", done);
        file.stream.pipe(stream);
    },

    _removeFile(req, file, callback) {
        cloudinary.uploader.destroy(
            file.filename,
            { resource_type: file.resource_type || "image" },
            (error) => callback(error)
        );
    },
};

module.exports = multer({ storage });

import multer from "multer"
const multer_uploads=multer({storage:multer.diskStorage({})})

export default multer_uploads
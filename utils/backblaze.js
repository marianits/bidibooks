import B2 from 'backblaze-b2';

// Uploads a file to the Backblaze B2 bucket and returns its public URL.
// There are no real folders in B2: slashes in `fileName` act as folders.
export async function uploadHandler(fileData, fileType, fileName) {
  const b2 = new B2({
    applicationKeyId: process.env.BACKBLAZE_KEY_ID,
    applicationKey: process.env.BACKBLAZE_APP_KEY,
  });

  // authorize() returns the download URL; getUploadUrl() the upload URL and token.
  const { data: authData } = await b2.authorize();
  const { data: uploadData } = await b2.getUploadUrl({
    bucketId: process.env.BACKBLAZE_BUCKET_ID,
  });

  const { data } = await b2.uploadFile({
    uploadUrl: uploadData.uploadUrl,
    uploadAuthToken: uploadData.authorizationToken,
    data: fileData,
    fileName,
    mime: fileType || undefined,
  });

  return {
    url: `${authData.downloadUrl}/file/${authData.allowed.bucketName}/${data.fileName}`,
  };
}

export default uploadHandler;

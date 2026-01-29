
exports.handler = async function (context, event, callback) {
    var jsforce = require('jsforce');
    var axios = require('axios');
    var moment = require('moment');
    const username = context.SALESFORCE_USERNAME; //salesforce account username
    const password = context.SALESFORCE_PASSWORD; //salesforce account password

    const connection = new jsforce.Connection({
        loginUrl: context.SALESFORCE_LOGIN_URL //salesforce url
    });  //created connection


    // // aws configuration and s3upload
    // AWS.config.update({ region: context.BUCKET_REGION });
    // AWS.config.update({ accessKeyId: context.ACCESS_KEY_ID, secretAccessKey: context.SECRET_ACCESS_KEY });
    // const s3Stream = S3UploadStream(new AWS.S3({ region: context.BUCKET_REGION }));



    //login to salesforce
    connection.login(username, password + context.SALESFORCE_SECRET_TOKEN, async (err, res) => {
        if (err) {
            console.log('err++login', err);
            callback(null, err);
        } else {

            const channel = "/data/ChangeEvents";

            // const replayId = -2; // -2 is all retained events
            const replayId = -1; // receive only new messages without replay

            const replayExt = new jsforce.StreamingExtension.Replay(channel, replayId);
            const fayeClient = connection.streaming.createClient([replayExt]); //streaming client creation


            // subscription for given channel
            fayeClient.subscribe(channel, data => {
                console.log('received data', data); //data retrival on channel


                // //upload streaming data to s3
                // const AWSKEY = `${moment.utc().format("YYYYMMDD")}/${data.event.replayId}`
                // let upload = s3Stream.upload({ Bucket: context.BUCKET_NAME, Key: AWSKEY, ContentType: 'text/plain; charset=us-ascii' });
                // const uploadData = JSON.stringify(data);
                // uploadData.pipe(upload);

                // const uploadResponse = new Promise((resolve, reject) => {
                //     upload.on('uploaded', resolve);
                //     upload.on('error', reject);
                // });



                //upload to custom URL
                axios.post(context.UPLOAD_URL, {
                    data
                }).then(res => {
                    console.log("Streaming Data uploaded to custom place successfully");
                }).catch(err => {
                    console.log("Error to upload Streaming Data", err);
                })


            });
        }
    })
}



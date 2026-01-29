exports.handler = async function (context, event, callback) {
    var jsforce = require('jsforce');
    const username = context.SALESFORCE_USERNAME;
    const password = context.SALESFORCE_PASSWORD;

    const connection = new jsforce.Connection({
        loginUrl: context.SALESFORCE_LOGIN_URL
    });


    connection.login(username, password + context.SALESFORCE_SECRET_TOKEN, async (err, res) => {
        if (err) {
            console.log('err++login', err);
            callback(null, err);
        } else {
            connection.sobject("Account").destroy(event.Id, function (err, ret) {
                if (err || !ret.success) {
                    callback(null, err);
                }
                console.log('Deleted account Successfully : ' + ret);
                callback(null, ret);
            });
        }
    });

};

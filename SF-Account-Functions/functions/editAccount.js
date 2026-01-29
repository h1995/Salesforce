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


            connection.query(
                `SELECT Name,Id,RecordTypeId,Website,Account_Sales_Tier__c,Originating_Business_Unit__c,Industry_Vertical__c,Phone,CurrencyIsoCode FROM Account WHERE Phone='${event.phone}' and Name='${event.name}'`,
                (err, data) => {
                    if (err) {
                        console.log('Error to fetch Account');
                        callback(null, err);
                    } else {
                        console.log('data', data);

                        const updateObject = {
                            Id: data.records[0].Id,
                            Website: event.Website //i.e. website latest value
                        }

                        if (data.records.length) {
                            connection.sobject("Account").update({ ...updateObject }, function (err, ret) {
                                if (err || !ret.success) {
                                    callback(null, err);
                                }
                                console.log('Edited Successfully', ret);
                                callback(null, ret);

                            });
                        } else {
                            callback(null, { message: 'No records Found!' })
                        }

                    }
                });
        }
    });

};

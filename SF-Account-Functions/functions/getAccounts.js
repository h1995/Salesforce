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
            console.log("do query here---", res);


            // connection.sobject("Account").retrieve("001DJ00000jXk1WYAS", function (err, account) {
            //     if (err) { callback(null, error) };
            //     console.log("Name : " + account);
            //     callback(null, account);
            //     // ...
            // });

            // Website,Account_Sales_Tier__c,Originating_Business_Unit__c,Industry_Vertical__c,Phone,CurrencyIsoCode

            connection.query(
                `SELECT Name,Id,RecordTypeId,Website,Account_Sales_Tier__c,Originating_Business_Unit__c,Industry_Vertical__c,Phone,CurrencyIsoCode FROM Account`,
                (err, data) => {
                    if (err) {
                        console.log('err in query');
                        callback(null, err);
                    } else {
                        console.log('data', data);
                        if (data.records.length) {
                            callback(null, {
                                isAccount: true,
                                data: data.records
                            });
                        }
                    }
                });
        }
    });

};

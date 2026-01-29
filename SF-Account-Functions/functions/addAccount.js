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
            console.log("here")
            const accountObj = {
                Name: event.name,
                Website: event.website,
                Account_Sales_Tier__c: event.accountSalesTier,
                Originating_Business_Unit__c: event.originatingBusiness,
                Industry_Vertical__c: event.industryVertical,
                Phone: event.phone,
                CurrencyIsoCode: event.currency,
                // BillingStreet: event.billingAddress.street,
                // BillingCity: event.billingAddress.city,
                // BillingState: event.billingAddress.state,
                // BillingPostalCode: event.billingAddress.postalCode,
                // BillingCountry: event.billingAddress.country,
                // BillingStateCode: event.billingAddress.stateCode,
                // BillingCountryCode: event.billingAddress.countryCode,
                // BillingLatitude: event.billingAddress.longitude,
                // BillingLongitude: event.billingAddress.longitude,
                // BillingGeocodeAccuracy: event.billingAddress.geocodeAccuracy,
            }

            connection.sobject("Account").create({ ...accountObj }, function (err, ret) {
                if (err || !ret.success) {
                    callback(null, err);
                } else {
                    console.log('Added Successfully : ' + ret);
                    callback(null, ret);
                }
            });
        }
    });

};

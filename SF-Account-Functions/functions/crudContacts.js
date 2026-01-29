const jsforce = require('jsforce');
exports.handler = async function (context, event, callback) {
    const username = context.SALESFORCE_USERNAME;
    const password = context.SALESFORCE_PASSWORD;


    const connection = new jsforce.Connection({
        loginUrl: context.SALESFORCE_LOGIN_URL
    });


    await connection.login(username, password + context.SALESFORCE_SECRET_TOKEN, async (err, res) => {
        if (err) {
            callback(null, err)
        } else {
            if (event.operationName == 'fetchContacts') {
                console.log("fetchContacts");

                if (event.Id) {
                    connection.sobject("Contact").retrieve(event.Id, function (err, contact) {
                        if (err) {
                            callback(null, err)
                        } else {
                            console.log("Name : " + contact);
                            callback(null, contact);
                        }
                    });
                }
                else {
                    const contactFields = `Name,Id,AccountId,LastName,FirstName,Phone,Fax,Email,Title,AssistantName,LeadSource,CurrencyIsoCode,OwnerId,CreatedDate,CreatedById,LastModifiedDate,LastModifiedById,PhotoUrl`;
                    // savingAccountBalance,savingAccountBeneficiary,checkingAccountNo,
                    // checkingAccountBalance,checkingAccountBeneficiary,checkingAccountPin,creditCardNo,creditCardBalance,availableCredit,dueDate,mortgageAccountNo`;

                    let selectQuery = `SELECT ${contactFields} FROM Contact`
                    if (event.Phone) {
                        selectQuery = `SELECT ${contactFields} FROM Contact WHERE Phone='${event.Phone}'`
                    }
                    connection.query(
                        selectQuery,
                        (err, data) => {
                            if (err) {
                                console.log('err in query');
                                callback(null, err);
                            } else {
                                console.log('data', data);
                                if (data.records.length) {
                                    if (event.Phone) {
                                        connection.sobject("Contact").retrieve(data.records[0].Id, function (err, contact) {
                                            if (err) {
                                                callback(null, err)
                                            } else {
                                                console.log("Name : " + contact);
                                                callback(null, contact);
                                            }
                                        });
                                    } else {
                                        callback(null, {
                                            isAccount: true,
                                            data: data.records
                                        });
                                    }

                                } else {
                                    callback(null, { Error: "Records not found" })
                                }
                            }
                        });
                }



            } else if (event.operationName == 'createContact') {
                console.log("CreateContact")

                const contactObj = {
                    LastName: event.LastName ? event.LastName : null,
                    FirstName: event.FirstName ? event.FirstName : null,
                    Phone: event.Phone ? event.Phone : null,
                    Fax: event.Fax ? event.Fax : null,
                    Email: event.Email ? event.Email : null,
                    Title: event.Title ? event.Title : null,
                    AssistantName: event.AssistantName ? event.AssistantName : null,
                    LeadSource: event.LeadSource ? event.LeadSource : null,
                    CurrencyIsoCode: event.CurrencyIsoCode ? event.CurrencyIsoCode : null,
                    Saving_Account_Balance__c: event.Saving_Account_Balance__c ? event.Saving_Account_Balance__c : null,
                    Saving_Account_Beneficiary__c: event.Saving_Account_Beneficiary__c ? event.Saving_Account_Beneficiary__c : null,
                    CHECKING_ACCOUNT_No__c: event.CHECKING_ACCOUNT_No__c ? event.CHECKING_ACCOUNT_No__c : null,
                    CHECKING_ACCOUNT_Balance__c: event.checkingAccountBalance ? event.checkingAccountBalance : null,
                    CHECKING_ACCOUNT_Beneficiary__c: event.CHECKING_ACCOUNT_Beneficiary__c ? event.CHECKING_ACCOUNT_Beneficiary__c : null,
                    CHECKING_ACCOUNT_Account_PIN__c: event.CHECKING_ACCOUNT_Account_PIN__c ? event.CHECKING_ACCOUNT_Account_PIN__c : null,
                    CREDIT_CARD_No__c: event.CREDIT_CARD_No__c ? event.CREDIT_CARD_No__c : null,
                    CREDIT_CARD_Balance__c: event.CREDIT_CARD_Balance__c ? event.CREDIT_CARD_Balance__c : null,
                    Available_Credit__c: event.Available_Credit__c ? event.Available_Credit__c : null,
                    Due_Date__c: event.Due_Date__c ? event.Due_Date__c : null,
                    Mortgage_Account_No__c: event.Mortgage_Account_No__c ? event.Mortgage_Account_No__c : null
                }

                await connection.sobject("Contact").create({ ...contactObj }, function (err, ret) {
                    if (err || !ret.success) {
                        callback(null, err);
                    } else {
                        console.log('Added Successfully : ' + ret);
                        callback(null, ret);
                    }
                });

            } else if (event.operationName == 'updateContact') {
                console.log("updateContact")

                const updateObject = {
                    ...event.data
                }

                connection.sobject("Contact").update({ ...updateObject }, function (err, ret) {
                    if (err || !ret.success) {
                        console.log("error---", err)
                        callback(null, {
                            error: err,
                            message: `${err}`
                        });
                    } else {
                        console.log('Edited Successfully', ret);
                        callback(null, ret);
                    }


                });

            } else if (event.operationName == 'removeContact') {
                console.log("removeContact");

                if (event.Id) {
                    await connection.sobject("Contact").destroy(event.Id, function (err, ret) {
                        if (err || !ret.success) {
                            console.log("Error Delete");
                            callback(null, err);
                        }
                        else {
                            console.log('Deleted Successfully');
                            callback(null, ret);
                        }
                    });
                } else {
                    callback(null, {
                        staus: 500,
                        body: { message: "Id is missing" }
                    });
                }

            } else {
                callback(null, { message: "oprationName is missing!" });
            }
        }
    });

};

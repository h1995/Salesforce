const jsforce = require('jsforce');
exports.handler = async function (event) {
    const username = process.env.SALESFORCE_USERNAME;
    const password = process.env.SALESFORCE_PASSWORD;


    const connection = new jsforce.Connection({
        loginUrl: process.env.SALESFORCE_LOGIN_URL
    });



    const eventValues = JSON.parse(event.body);

    console.log("eventValues---", eventValues);



    return await new Promise((resolve, reject) => {
        connection.login(username, password + process.env.SALESFORCE_SECRET_TOKEN, async (err, res) => {
            if (err) {
                resolve({
                    error: err,
                    message: `${err}`
                });
            } else {
                if (eventValues.operationName == 'fetchContacts') {

                    if (eventValues.Id) {
                        await connection.sobject("Contact").retrieve(eventValues.Id, function (err, contact) {
                            if (err) {

                                resolve({
                                    error: err,
                                    message: "Id not found"
                                });

                            } else {
                                console.log("Name : " + contact);
                                resolve({
                                    data: contact
                                });
                            }
                        });
                    } else {
                        const contactFields = `Name,Id,AccountId,LastName,FirstName,Phone,Fax,Email,Title,AssistantName,LeadSource,CurrencyIsoCode,OwnerId,CreatedDate,CreatedById,LastModifiedDate,LastModifiedById,PhotoUrl`;
                        // savingAccountBalance,savingAccountBeneficiary,checkingAccountNo,
                        // checkingAccountBalance,checkingAccountBeneficiary,checkingAccountPin,creditCardNo,creditCardBalance,availableCredit,dueDate,mortgageAccountNo`;


                        let selectQuery = `SELECT ${contactFields} FROM Contact`
                        if (eventValues.Phone) {
                            selectQuery = `SELECT ${contactFields} FROM Contact WHERE Phone='${eventValues.Phone}'`
                        }


                        connection.query(
                            selectQuery,
                            (err, data) => {
                                if (err) {
                                    console.log('err in query');
                                    resolve({
                                        error: err
                                    });
                                } else {
                                    console.log('data', data);
                                    if (data.records.length) {

                                        if (eventValues.Phone) {
                                            connection.sobject("Contact").retrieve(data.records[0].Id, function (err, contact) {
                                                if (err) {
                                                    resolve({
                                                        error: err
                                                    });
                                                } else {
                                                    console.log("Name : " + contact);
                                                    resolve({
                                                        data: contact
                                                    });
                                                }
                                            });
                                        } else {
                                            resolve({
                                                data: data.records
                                            });
                                        }


                                    } else {
                                        resolve({
                                            error: "Records not found"
                                        });
                                    }
                                }
                            });
                    }



                } else if (eventValues.operationName == 'createContact') {

                    const contactObj = {
                        ...eventValues.data
                    }

                    await connection.sobject("Contact").create({ ...contactObj }, function (err, ret) {
                        if (err || !ret.success) {
                            resolve({
                                error: err,
                                message: `${err}`
                            });
                        } else {
                            console.log('Added Successfully : ' + ret);
                            resolve({
                                data: {
                                    "success": true,
                                    "Id": ret.id,
                                    "message": "Contact is created successfully"
                                }
                            });
                        }
                    });

                } else if (eventValues.operationName == 'updateContact') {

                    const updateObject = {
                        ...eventValues.data
                    }

                    connection.sobject("Contact").update({ ...updateObject }, function (err, ret) {
                        if (err || !ret.success) {
                            if (err.errorCode == "NOT_FOUND") {
                                resolve({
                                    error: err,
                                    message: "Id not found"
                                });
                            } else {
                                resolve({
                                    error: err,
                                    message: `${err}`
                                })
                            }

                        } else {
                            console.log('Edited Successfully', ret);

                            resolve({
                                data: {
                                    "success": true,
                                    "Id": ret.id,
                                    "message": "Contact is updated successfully"
                                }
                            });
                        }


                    });

                } else if (eventValues.operationName == 'removeContact') {

                    if (eventValues.Id) {
                        await connection.sobject("Contact").destroy(eventValues.Id, function (err, ret) {
                            if (err || !ret.success) {
                                console.log("Error Delete");
                                resolve({
                                    error: err,
                                    message: "Id not found"
                                });
                            }
                            else {
                                console.log('Deleted Successfully');
                                resolve({
                                    data: {
                                        "success": true,
                                        "Id": ret.id,
                                        "message": "Contact is deleted successfully"
                                    }
                                });
                            }
                        });
                    } else {
                        resolve({
                            error: "Id is missing"
                        });
                    }

                } else {
                    resolve({
                        error: {
                            "name": "REQUIRED_FIELD_MISSING",
                            "errorCode": "REQUIRED_FIELD_MISSING",
                            "fields": [
                                "operationName"
                            ]
                        }
                    });
                }
            }
        });
    })



};

sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/core/Core",
	"sap/ui/layout/HorizontalLayout",
	"sap/ui/core/format/NumberFormat",
	"sap/ui/layout/VerticalLayout",
	"sap/ui/core/format/DateFormat",
	"sap/m/Dialog",
	"sap/m/DialogType",
	"sap/m/Button",
	"sap/m/ButtonType",
	"sap/m/Label",
	"sap/m/MessageToast",
	"sap/m/MessageBox",
	"sap/m/Text",
	"sap/m/TextArea",
	"tco/pmfApprove/model/formatter",
	'sap/ui/model/Filter',
	'sap/ui/model/FilterOperator',
	"sap/m/BusyDialog"
], function(Controller, Core, HorizontalLayout, NumberFormat, VerticalLayout, DateFormat, Dialog, DialogType, Button, ButtonType, Label,
	MessageToast, MessageBox,
	Text,
	TextArea, formatter, Filter, FilterOperator, BusyDialog) {
	"use strict";

	return Controller.extend("tco.pmfApprove.controller.CreateRequest", {
		formatter: formatter,
		onInit: function() {
			this.oBusy = new BusyDialog();
			this.oBusy.setBusyIndicatorDelay(0);
			this.oOwnerComponent = this.getOwnerComponent();

			this.oRouter = this.oOwnerComponent.getRouter();
			this.oModel = this.oOwnerComponent.getModel();

			var oComponentData = this.oOwnerComponent.getComponentData();

			if (oComponentData && oComponentData.startupParameters.Admin !== undefined) {

				this.ADMIN = "X";

				this.getView().byId("payLevelLbl").setVisible(false);
				this.getView().byId("PayScale").setVisible(false);
				this.getView().byId("baseSaleLbl").setVisible(false);
				this.getView().byId("BaseSal").setVisible(false);

				this.getView().byId("currpayLevelLbl").setVisible(false);
				this.getView().byId("currPay").setVisible(false);
				this.getView().byId("currbaseSaleLbl").setVisible(false);
				this.getView().byId("currBaseSal").setVisible(false);
				this.getView().byId("payLevelCol").setVisible(false);
				this.getView().byId("baseSaleCol").setVisible(false);

			} else {
				this.ADMIN = "";
			}

			this.oRouter.getRoute("master").attachPatternMatched(this._onProductMatched, this);
			this.oRouter.getRoute("detail").attachPatternMatched(this._onProductMatched, this);
			this.oRouter.getRoute("detailDetail").attachPatternMatched(this._onProductMatched, this);
			this.oRouter.getRoute("createRequest").attachPatternMatched(this._onNewRequestMatched, this);

			/*	this.getView().byId("OthReasonLbl").setVisible(false);
				this.getView().byId("OthReason").setVisible(false);
				this.getView().byId("SubNamelbl").setVisible(false);
				this.getView().byId("SubName").setVisible(false);*/

			var oTable = this.getView().byId("PMFTable");

			var oEmpData = {
				"EmpPoints": []
			};
			var oJsonModelTrip = new sap.ui.model.json.JSONModel();
			var oJsonModelTrip1 = new sap.ui.model.json.JSONModel();
			var oPMFData = {
				"EmployeeList": []
			};

			var oViewModel = new sap.ui.model.json.JSONModel({
				number: 0
			}, true);
			this.getView().setModel(oViewModel, "viewModel");

			oJsonModelTrip.setData(oPMFData);
			oJsonModelTrip1.setData(oEmpData);

			//oTable.setModel(oJsonModelTrip1, "PMFEmpModel");
			//Get all data
			//Get User data

			//create a json model	
			var oJsonModelUser = new sap.ui.model.json.JSONModel();
			var oModel = this.getOwnerComponent().getModel("TripModel"); //debug
			oTable.setModel(oJsonModelTrip1, "PMFDetailsModel");
			//make uri
			//var that = this;
			//var sUri = "/ety_employeeSet";
			/*	oModel.read(sUri, {

				success: function(oData, oResponse) {
					var oGetData = oJsonModelTrip.getData();
					oGetData.EmployeeList = oData.results;
				//	oJsonModelUser.setData(oData);
oTable.setModel(oJsonModelTrip, "PMFDetailsModel");
				//	that.getView().setModel(oJsonModelUser, "EmpModel");
				},
				error: function(oError, oResponse) {

				}

			});*/
			var that = this;
			var ADMIN = that.ADMIN;
			var afilterNotif = [];
			afilterNotif.push(new sap.ui.model.Filter('IsAdmin', 'EQ', ADMIN));
			var sPath = "/ety_employeeSet";
			var oEmpJsonModel = new sap.ui.model.json.JSONModel();
			oModel.read(sPath, {
				filters: afilterNotif,
				success: function(oData, oResponse) {
					oEmpJsonModel.setData(oData);
					that.getView().setModel(oEmpJsonModel, "EMPMODEL");
					that.getOwnerComponent().setModel(oEmpJsonModel, "EMPMODEL");

				},
				error: function(oError, oResponse) {

				}

			});
			// var sPath1 = "/ety_PositionSet";
			// var oPosJsonModel = new sap.ui.model.json.JSONModel();
			// oModel.read(sPath1, {
			// 	success: function(oData1, oResponse1) {
			// 		oPosJsonModel.setData(oData1);
			// 		that.getView().setModel(oPosJsonModel, "POSMODEL");
			// 		that.getOwnerComponent().setModel(oPosJsonModel, "POSMODEL");

			// 	},
			// 	error: function(oError, oResponse1) {

			// 	}

			// });

			var sPath2 = "/ety_reasonSet";
			var oResJsonModel2 = new sap.ui.model.json.JSONModel();
			var posTemp;
			oModel.read(sPath2, {

				success: function(oData2, oResponse2) {
					oResJsonModel2.setData(oData2);
					that.posTemp = oData2.results[16];
					that.getView().setModel(oResJsonModel2, "RESMODEL");
					that.getOwnerComponent().setModel(oResJsonModel2, "RESMODEL");

				},
				error: function(oError, oResponse2) {

				}

			});

		},

		onEditToggleButtonPress: function() {
			var oObjectPage = this.getView().byId("ObjectPageLayout"),
				bCurrentShowFooterState = oObjectPage.getShowFooter();

			oObjectPage.setShowFooter(!bCurrentShowFooterState);
		},

		handleFullScreen: function() {
			var sNextLayout = this.oModel.getProperty("/actionButtonsInfo/midColumn/fullScreen");
			this.oRouter.navTo("detail", {
				layout: sNextLayout,
				product: this._product
			});
		},

		handleExitFullScreen: function() {
			var sNextLayout = this.oModel.getProperty("/actionButtonsInfo/midColumn/exitFullScreen");
			this.oRouter.navTo("detail", {
				layout: sNextLayout,
				product: this._product
			});
		},

		handleClose: function() {
			var sNextLayout = this.oModel.getProperty("/actionButtonsInfo/midColumn/closeColumn");
			this.oRouter.navTo("master", {
				layout: sNextLayout
			});
		},

		onExit: function() {
			this.oRouter.getRoute("master").detachPatternMatched(this._onProductMatched, this);
			this.oRouter.getRoute("detail").detachPatternMatched(this._onProductMatched, this);
		},

		onInputLiveChange: function(oEvent) {
			var oControl = oEvent.getSource();
			this.validateFloatInput(oControl);
		},
		onInputChange: function(oEvent) {
			var oControl = oEvent.getSource();
			this.validateFloatInput(oControl);
		},
		validateFloatInput: function(oControl) {
			var oBinding = oControl.getBinding("value");
			var oValue = oControl.getValue();
			try {
				var oParsedValue = oBinding.getType().parseValue(oValue, oBinding.sInternalType); // throw error if cannot parse value
				if (oParsedValue) {
					oControl.setValueState(sap.ui.core.ValueState.None);
				} else {
					oControl.setValueState(sap.ui.core.ValueState.Error);
				}
			} catch (ex) {
				oControl.setValueState(sap.ui.core.ValueState.Error);
			}
		},

		onSubmit: function() {
			/*Start of -> Changes for Task 5236951 - Redundant 'Add' step -- Validation */

			var oTable1 = this.getView().byId("PMFTable");

			var oFullData = oTable1.getModel("PMFDetailsModel").getData().EmpPoints;

			if (oFullData.length > 0) {
				oFullData.splice(0, 1);
				var oTabModel = oTable1.getModel("PMFDetailsModel");
				oTabModel.updateBindings();
			}

			var oFromDate = this.getView().byId("begDate").getValue();
			var oToDate = this.getView().byId("endDate").getValue();
			var oBaseSal = this.getView().byId("BaseSal").getValue();
			var poFromDate = this.getView().byId("posStDt").getValue();
			var poToDate = this.getView().byId("posEndDt").getValue();
			var newFromDate = this.getView().byId("newPosStDt").getValue();
			var newToDate = this.getView().byId("newPosEndDt").getValue();
			var posCheck = this.getView().byId("Position").getValue();
			var oFloatFormat = NumberFormat.getFloatInstance();

			var sFromDate;
			var sToDate;
			var pFromDate; //Current Position From Date
			var pToDate; //Current Position To Date
			var nFromDate; //New Position From Date
			var nToDate; //New Position End Date

			if (newFromDate === null || newFromDate === "" || newFromDate === undefined) {
				nFromDate = null;
			} else {
				nFromDate = newFromDate;
			}

			if (newToDate === null || newToDate === "" || newToDate === undefined) {
				nToDate = null;
			} else {
				nToDate = newToDate;
			}

			if (poFromDate === null || poFromDate === "" || poFromDate === undefined) {
				pFromDate = null;
			} else {
				pFromDate = poFromDate;
			}

			if (poToDate === null || poToDate === "" || poToDate === undefined) {
				pToDate = null;
			} else {
				pToDate = poToDate;
			}

			if (oToDate !== "") {
				if (oToDate < oFromDate) {
					sap.m.MessageToast.show(this.getView().getModel("i18n").getResourceBundle().getText("stDtMsg"));
					return;
				}

			}

			// if (oFromDate.lastIndexOf(":") > oFromDate.indexOf(":")) {
			// 	sFromDate = oFromDate.substring(0, 10);
			// }

			if (oToDate === null || oToDate === "" || oToDate === undefined) {
				sap.m.MessageToast.show(this.getView().getModel("i18n").getResourceBundle().getText("selEndDate"));
				return;
			} else

			// if (oToDate.lastIndexOf(":") > oToDate.indexOf(":")) {
			// 	sToDate = oToDate.substring(0, 10);
			// }

			if (oFromDate === "") { //QJTJ
				sap.m.MessageToast.show(this.getView().getModel("i18n").getResourceBundle().getText("plsEntStDt"));
				return;
			}

			if (oBaseSal.length > 16) {
				sap.m.MessageToast.show(this.getView().getModel("i18n").getResourceBundle().getText("ValueExceed"));
				return;
			}
			//var oModel = oTable.getModel();
			<!--QXYO
			// var sTemp = oFromDate.toString().split("/");
			// var sFromDate = sTemp[1] + "/" + sTemp[0] + "/" + sTemp[2];
			// if (oToDate !== "") // QJTJ
			// {
			// 	sTemp = oToDate.toString().split("/");
			// 	sToDate = sTemp[1] + "/" + sTemp[0] + "/" + sTemp[2];
			// } -->
			//QXYO
			// var sBB = this.getView().byId("BB").getState();
			// if (sBB) {
			// 	var sBBtext = "Base Business";
			// } else {
			// 	var sBBtext = "FGP";
			// }
			var itemsel = this.getView().byId("Justification").getSelectedItems();
			if (itemsel.length === 0) {
				sap.m.MessageToast.show(this.getView().getModel("i18n").getResourceBundle().getText("plsEntResCh"));
				return; //QJTJ
			} else {
				var sJustification = "";
				//var sTemp1 = "";
				for (var i = 0; i < itemsel.length; i++) {
					if (i === 0) {
						sJustification = itemsel[i].getText();
					} else {
						sJustification = sJustification + "," + itemsel[i].getText();

					}
					var that = this;
					//if (itemsel[i].getText() === that.posTemp.REASON) {
					if (nToDate < oToDate) {
						var newPosEndDate = this.getView().byId("newPosEndDt").getValue();
						var dateMsg = newPosEndDate.substring(8, 10) + '.' + newPosEndDate.substring(5, 7) + '.' + newPosEndDate.substring(0, 4);
						sap.m.MessageToast.show(this.getView().getModel("i18n").getResourceBundle().getText("tempMovMsg", [posCheck, dateMsg]));
						return;
					}
					//}

				}
			}

			if (posCheck === "" || posCheck === null || posCheck === undefined) {
				sap.m.MessageToast.show(this.getView().getModel("i18n").getResourceBundle().getText("plsSelPos"));
				return;
			}
			//var aData = oTable1.getBinding("items").getModel("PMFDetailModel").getData().EmpPoints;
			var aData = oTable1.getBinding("items").getModel("PMFDetailsModel").getData().EmpPoints;

			// for (var j = 0; j < aData.length; j++) {
			// 	if (this.getView().byId("employeeInput").getValue() === aData[j].Pernr) {
			// 		var emp = this.getView().byId("employeeInput").getValue();
			// 		sap.m.MessageToast.show("Entry for employee :" + emp + " already  exists below. Delete to add new.");
			// 		return;
			// 	}
			// }

			if (aData.length > 0) {
				sap.m.MessageToast.show(this.getView().getModel("i18n").getResourceBundle().getText("cantAdd"));
				return;
			}

			aData.push({
				//			"MovementId":   ,
				"Pernr": this.getView().byId("employeeInput").getValue(),
				"SupPernr": this.getView().byId("supPernr").getValue(),
				//"AttemptNo":   ,
				//"Initiator":   ,
				"CCIND": "",
				"TCOIND": this.TCOIND,
				"EmpName": this.getView().byId("EmpName").getValue(),
				"EmployeeType": this.getView().byId("EmpType").getValue(),
				//"EmpType":   ,
				//"BB": sBBtext,
				"Begda": oFromDate,
				"Endda": oToDate,
				"Post": this.getView().byId("currPost").getValue(),
				"Postype": this.getView().byId("currPosStat").getValue(),
				"JobTitleCurr": this.getView().byId("currJobTitle").getValue(),
				"BegdaCurr": pFromDate,
				"EnddaCurr": pToDate,
				"DeptCurr": this.getView().byId("currDept").getValue(),
				"CareaCurr": this.getView().byId("cntrlArea").getValue(),
				"CcCurr": this.getView().byId("currCC").getValue(),
				"ScheduCur": this.getView().byId("currWS").getValue(),
				"PayScaleCur": this.getView().byId("currPay").getValue(),
				"LocCur": this.getView().byId("currWL").getValue(),
				"AppNameCur": this.getView().byId("currLS").getValue(),
				"AnnBaseCurr": this.getView().byId("currBaseSal").getValue(),
				"PostNew": this.getView().byId("Position").getValue(),
				"PosType": this.getView().byId("posStat").getValue(),
				"BegdaNew": nFromDate,
				"EnddaNew": nToDate,
				"JobTitleNew": this.getView().byId("JobTitle").getValue(),
				"DeptNew": this.getView().byId("Depart").getValue(),
				"CareaNew": this.getView().byId("cntrlAreaNew").getValue(),
				"CcNew": this.getView().byId("cc").getValue(),
				"ScheduNew": this.getView().byId("WS").getValue(),
				"PayScaleNew": this.getView().byId("PayScale").getValue(),
				"AnnBaseNew": this.getView().byId("BaseSal").getValue(),
				"LocNew": this.getView().byId("WL").getValue(),
				"AppNameNew": this.getView().byId("LS").getValue(),
				"Justification": sJustification,
				"Refer": this.getView().byId("Ref").getValue(),
				"reason": this.getView().byId("JustText").getValue()
			});

			//"WorkflowStatus";

			//	this.getView().byId("subBtn").setEnabled(true); //Changes for Task 5236951 - Redundant 'Add' step -- Commenting the code for disabling Submit Button
			oTable1.getBinding("items").refresh(true);
			/*End of -> Changes for Task 5236951 - Redundant 'Add' step -- Validation */
			var oEntityData = {};
			var oTable1 = this.getView().byId("PMFTable");
			var convertAnnBase = "";

			//Array Creation
			var arrPMF = [];

			//var oPMF1 = this.getView().byId("PMFTable").getModel("PMFDetailsModel").getData().EmpPoints;
			var oPMF1 = oTable1.getBinding("items").getModel().getData().EmpPoints;
			for (var i = 0; i < oPMF1.length; i++) {
				var oPMF = {};

				oEntityData.Pernr = oPMF1[i].Pernr;
				oPMF.MovementId = '00000000';
				oPMF.Pernr = oPMF1[i].Pernr;
				oPMF.SupPernr = oPMF1[i].SupPernr;
				//oPMF.AttemptNo = oPMF1.;
				oPMF.AppNameCur = oPMF1[i].AppNameCur;
				oPMF.Initiator = "";
				oPMF.WorkflowStatus = "";
				oPMF.EmpName = oPMF1[i].EmpName;
				oPMF.EmpType = oPMF1[i].EmployeeType;
				oPMF.TCOIND = oPMF1[i].TCOIND;
				oPMF.SupPernrCur = this.AppPernr;
				/*	if (oPMF.EmpType === "TCO employees") {
						oPMF.TCOIND = "X";
					}*/
				//oPMF.Begda = oFormat.format(new Date(oPMF1[i].Begda));

				oPMF.Begda = oPMF1[i].Begda + "T00:00";
				if (oPMF1[i].Endda === null || oPMF1[i].Endda === "" || oPMF1[i].Endda === undefined) {
					oPMF.Endda = null;
				} else {
					oPMF.Endda = oPMF1[i].Endda + "T00:00";
				}

				oPMF.Post = oPMF1[i].Post;
				oPMF.PosTypeCurr = oPMF1[i].Postype;
				oPMF.JobTitleCurr = oPMF1[i].JobTitleCurr;
				if (oPMF1[i].BegdaCurr === null || oPMF1[i].BegdaCurr === "" || oPMF1[i].BegdaCurr === undefined) {
					oPMF.BegdaCurr = null;
				} else {
					oPMF.BegdaCurr = oPMF1[i].BegdaCurr + "T00:00";
				}
				if (oPMF1[i].EnddaCurr === null || oPMF1[i].EnddaCurr === "" || oPMF1[i].EnddaCurr === undefined) {
					oPMF.EnddaCurr = null;
				} else {
					oPMF.EnddaCurr = oPMF1[i].EnddaCurr + "T00:00";
				}

				oPMF.DeptCurr = oPMF1[i].DeptCurr;
				oPMF.CcCurr = oPMF1[i].CcCurr;
				oPMF.CareaCurr = oPMF1[i].CareaCurr;
				oPMF.ScheduCur = oPMF1[i].ScheduCur;
				oPMF.LocCur = oPMF1[i].LocCur;
				oPMF.PayScaleCur = oPMF1[i].PayScaleCur;
				oPMF.AnnBaseCurr = oPMF1[i].AnnBaseCurr;

				oPMF.AnnBaseNew = oPMF1[i].AnnBaseNew;
				oPMF.PostNew = oPMF1[i].PostNew;
				oPMF.AppNameNew = oPMF1[i].AppNameNew;
				oPMF.PosTypeNew = oPMF1[i].PosType;
				if (oPMF1[i].BegdaNew === null || oPMF1[i].BegdaNew === "" || oPMF1[i].BegdaNew === undefined) {
					oPMF.BegdaNew = null;
				} else {
					oPMF.BegdaNew = oPMF1[i].BegdaNew + "T00:00";
				}
				if (oPMF1[i].EnddaNew === null || oPMF1[i].EnddaNew === "" || oPMF1[i].EnddaNew === undefined) {
					oPMF.EnddaNew = null;
				} else {
					oPMF.EnddaNew = oPMF1[i].EnddaNew + "T00:00";
				}

				oPMF.JobTitleNew = oPMF1[i].JobTitleNew;
				oPMF.DeptNew = oPMF1[i].DeptNew;
				oPMF.CareaNew = oPMF1[i].CareaNew;
				oPMF.CcNew = oPMF1[i].CcNew;
				if (oPMF.CcCurr === oPMF.CcNew) {
					oPMF.CCIND = "X";
				}
				oPMF.ScheduNew = oPMF1[i].ScheduNew;
				oPMF.LocNew = oPMF1[i].LocNew;
				oPMF.PayScaleNew = oPMF1[i].PayScaleNew;
				oPMF.Justification = oPMF1[i].Justification;
				oPMF.Reason = oPMF1[i].reason;

				if (oPMF1[i].Refer === "Yes") {
					oPMF.Refer = "2";
				} else if (oPMF1[i].Refer === "No") {
					oPMF.Refer = "1";
				} else {
					oPMF.Refer = "";
				}

				oPMF.Active = "";
				oPMF.CreateDate = null;

				arrPMF.push(oPMF);
			}
			oEntityData.ety_DetailsSet = arrPMF;

			var oModel = this.getOwnerComponent().getModel("TripModel");
			//make uri
			var that = this;
			var sUri = "/ety_mainSet";
			var oHeaders = {
				"X-Requested-With": "X",
				"Accept": "application/json"
			};
			this.oBusy.open();
			oModel.create(

				sUri, oEntityData
				//{
				//	"d": oEntityData
				//}
				, {
					headers: oHeaders,
					success: function(oData, oResponse) {
						this.oBusy.close();
						if (this.byId("UploadCollection").getItems().length) {
							this.oDetails = {
								MovementId: oData.ety_DetailsSet.results[0].MovementId,
								Pernr: oData.ety_DetailsSet.results[0].Pernr
							};
							this.byId("UploadCollection").upload();
						}
						sap.m.MessageToast.show(that.getView().getModel("i18n").getResourceBundle().getText("pmfSucc"));
						var hash = "Shell-home";
						var urlVal = 'BusinessUser-approveLS&/createReq/EndColumnFullScreen';
						var url = window.location.href.split(urlVal)[0] + hash;
						window.open(url, '_self');
						that.onReset();

					}.bind(this),
					error: function(error) {
						this.oBusy.close();
						if (error.responseText) {
							var oError = JSON.parse(error.responseText);
							if (oError && oError.error && oError.error.innererror && oError.error.innererror.errordetails.length) {
								this.sText = "";
								oError.error.innererror.errordetails.forEach(function(oMessage) {
									this.sText = this.sText + oMessage.message + "\n";
								}.bind(this));
								sap.m.MessageBox.error(this.sText);
							}
						}
					}.bind(this)

				});

			oModel.setRefreshAfterChange(false);

		},
		onBeforeUploadStarts: function(oEvent) {
			var oUploadCollection = oEvent.getParameters();
			var sGuid = this.oDetails.MovementId;
			var sPernr = this.oDetails.Pernr;
			var oSlugJSON = {
				"PERNR": sPernr,
				"CLASSNAME": "ZPMF",
				"NAME": oEvent.getParameter("fileName"),
				"ATTRIBUTES": 'ZZUNQID=' + sGuid
			};
			var sSlugJSON = JSON.stringify(oSlugJSON);
			var oCustomerHeaderSlug = new sap.m.UploadCollectionParameter({
				name: "slug",
				value: encodeURIComponent(sSlugJSON)
			});
			oUploadCollection.addHeaderParameter(oCustomerHeaderSlug);
			var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
				name: "x-csrf-token",
				value: this.getOwnerComponent().getModel("TripModel").getSecurityToken()
			});
			oUploadCollection.addHeaderParameter(oCustomerHeaderToken);
		},

		onResetAfterBegdaChange: function() {

			var that = this;
			var oModel = this.getOwnerComponent().getModel("TripModel");
			var afilterPosition = [];
			var oBegda = that.getView().byId("begDate").getDateValue();
			var gmtHours = -oBegda.getTimezoneOffset() / 60;
			var oNewBegda = new Date(oBegda.getTime() + 60 * 60 * gmtHours * 1000);
			if (oBegda) {
				afilterPosition.push(new sap.ui.model.Filter('Date', 'EQ', oNewBegda));
				var sPath1 = "/ety_PositionSet";
				that.getView().byId("PositionText").setVisible(false);
				that.getView().byId("lblPositionText").setVisible(false);
				that.getView().byId("Position").setVisible(true);
				that.getView().byId("lblPosition").setVisible(true);
				that.getView().byId("Position").setBusy(true);
				oModel.read(sPath1, {
					filters: afilterPosition,
					success: function(oData1) {
						that.getView().byId("Position").setEnabled(true);
						that.getView().byId("Position").setBusy(false);
						that.getOwnerComponent().getModel("POSMODEL").setData(oData1);
					},
					error: function() {}

				});
			} else {
				that.getView().byId("lblPosition").setVisible(false);
				that.getView().byId("Position").setVisible(false);
				that.getView().byId("Position").setEnabled(false);
				that.getView().byId("lblPositionText").setVisible(true);
				that.getView().byId("PositionText").setVisible(true);
			}
			that.getView().byId("Position").setValue("");
			that.getView().byId("posStat").setValue("");
			that.getView().byId("JobTitle").setValue("");
			that.getView().byId("newPosStDt").setValue("");
			that.getView().byId("newPosEndDt").setValue("");
			that.getView().byId("Depart").setValue("");
			that.getView().byId("cntrlAreaNew").setValue("");
			that.getView().byId("cc").setValue("");
			that.getView().byId("PayScale").setSelectedKey("");
			that.getView().byId("BaseSal").setValue("");
			that.getView().byId("WS").setValue("");
			that.getView().byId("WL").setValue("");
			that.getView().byId("LS").setValue("");
			//	that.getView().byId("subBtn").setEnabled(false); //Changes for Task 5236951 - Redundant 'Add' step -- Commenting the code for disabling Submit Button
		},

		onReset: function() {
			var that = this;
			/* Start of -> Changes for Task 5236951 - Redundant 'Add' step -- Commenting the code for reset table data */
			/*	var oTable = that.getView().byId("PMFTable");
				//var oSelect = oTable.getSelectedContextPaths();
				var oFullData = oTable.getModel("PMFDetailsModel").getData().EmpPoints;
				var sIndex = 0;

				oFullData.splice(sIndex, 1);
				var oTabModel = oTable.getModel("PMFDetailsModel");
				oTabModel.updateBindings();*/
			/* End of -> Changes for Task 5236951 - Redundant 'Add' step -- Commenting the code for reset table data */

			that.getView().byId("employeeInput").setValue("");
			that.getView().byId("EmpName").setValue("");
			that.getView().byId("EmpType").setValue("");
			that.getView().byId("begDate").setValue("");
			that.getView().byId("endDate").setValue("");
			that.getView().byId("Justification").clearSelection();
			that.getView().byId("JustText").setValue("");
			that.getView().byId("currPost").setValue("");
			that.getView().byId("currPosStat").setValue("");
			that.getView().byId("currJobTitle").setValue("");
			that.getView().byId("posStDt").setValue("");
			that.getView().byId("posEndDt").setValue("");
			that.getView().byId("currDept").setValue("");
			that.getView().byId("Ref").setValue("");
			that.getView().byId("refLabel").setVisible(false);
			that.getView().byId("Ref").setVisible(false);
			that.getView().byId("currPay").setValue("");
			that.getView().byId("currBaseSal").setValue("");
			that.getView().byId("BaseSal").setValue("");
			that.getView().byId("cntrlArea").setValue("");
			that.getView().byId("currCC").setValue("");
			that.getView().byId("currWS").setValue("");
			that.getView().byId("currWL").setValue("");
			that.getView().byId("currLS").setValue("");

			that.getView().byId("Position").setValue("");

			that.getView().byId("posStat").setValue("");
			that.getView().byId("JobTitle").setValue("");
			that.getView().byId("Depart").setValue("");
			that.getView().byId("cntrlAreaNew").setValue("");
			that.getView().byId("cc").setValue("");
			that.getView().byId("PayScale").setSelectedKey("");
			that.getView().byId("WS").setValue("");
			that.getView().byId("WL").setValue("");
			that.getView().byId("LS").setValue("");
			//	that.getView().byId("subBtn").setEnabled(false); //Changes for Task 5236951 - Redundant 'Add' step -- Commenting the code for disabling Submit Button
		},

		/*onAddFrag: function(oEvent) {

			var oView = this.getView();

			if (!this._oLSDialog) {

				this._oLSDialog = sap.ui.xmlfragment("tLocFrag", "tco.pmfApprove.view.CreateLocation", this);

				oView.addDependent(this._oLSDialog);
			}
			this._oLSDialog.open();

		},*/
		closeLocFrag: function() {
			this._oLSDialog.close();
		},
		closeEmpFrag: function() {
			this._oESDialog.close();
		},

		handleSearch: function(oEvent) {
			var sValue = oEvent.getParameter("value");
			var oFilter = new Filter("Pernr", FilterOperator.Contains, sValue);
			var oFilterName = new Filter("EmpName", FilterOperator.Contains, sValue);
			var oFilterEmployeeType = new Filter("EmployeeType", FilterOperator.Contains, sValue);
			var oFilterPost = new Filter("Post", FilterOperator.Contains, sValue);
			var oFilterPosType = new Filter("PosType", FilterOperator.Contains, sValue);
			var oFilterJobTitleCurr = new Filter("JobTitleCurr", FilterOperator.Contains, sValue);
			var oFilterDepartment = new Filter("Department", FilterOperator.Contains, sValue);
			var oFilterCcCurr = new Filter("CcCurr", FilterOperator.Contains, sValue);
			var oFilterScheduCur = new Filter("ScheduCur", FilterOperator.Contains, sValue);
			var oFilterLocCur = new Filter("LocCur", FilterOperator.Contains, sValue);
			var oFilterAppName = new Filter("AppName", FilterOperator.Contains, sValue);
			var oFilterMain = new Filter([oFilter, oFilterName, oFilterEmployeeType, oFilterPost, oFilterPosType, oFilterJobTitleCurr,
				oFilterDepartment, oFilterCcCurr, oFilterScheduCur, oFilterLocCur, oFilterAppName
			], {
				and: false
			});

			var oBinding = oEvent.getSource().getBinding("items");
			if (sValue === "") {
				oFilterMain = [];
			}
			oBinding.filter([oFilterMain], "Application");

			oBinding.updateBindings();

			oBinding.filter([oFilterMain]);

			oBinding.updateBindings();
		},
		handleSearchPos: function(oEvent) {

			var sValue = oEvent.getParameter("value");
			var oFilter = new Filter("Position", FilterOperator.Contains, sValue);
			var oFilterJobTitle = new Filter("JobTitle", FilterOperator.Contains, sValue);
			var oFilterPosType = new Filter("PosType", FilterOperator.Contains, sValue);
			var oFilterDepartment = new Filter("Department", FilterOperator.Contains, sValue);
			var oFilterCc = new Filter("Cc", FilterOperator.Contains, sValue);
			var oFilterSchedule = new Filter("Schedule", FilterOperator.Contains, sValue);
			var oFilterLocation = new Filter("Location", FilterOperator.Contains, sValue);
			var oFilterAppName = new Filter("AppName", FilterOperator.Contains, sValue);

			var oFilterMain = new Filter([oFilter, oFilterJobTitle, oFilterPosType, oFilterDepartment, oFilterCc, oFilterSchedule,
				oFilterLocation, oFilterAppName
			], {
				and: false
			});

			var oBinding = oEvent.getSource().getBinding("items");
			if (sValue === "") {
				oFilterMain = [];
			}
			oBinding.filter([oFilterMain], "Application");

			oBinding.updateBindings();

			oBinding.filter([oFilterMain]);

			oBinding.updateBindings();

		},
		handleCloseFrag: function(oEvent) {
			// reset the filter

			var oBinding = oEvent.getSource().getBinding("items");
			oBinding.filter([]);

			var aContexts = oEvent.getParameter("selectedContexts");
			var oObject = aContexts[0].getObject();
			var reftext;

			var dt = DateFormat.getDateTimeInstance({
				pattern: "yyyy-MM-dd"
			});

			var sFromDate = oObject.BegdaCurr; // returns: Sat Aug 01 2020 00:00:00 <timezone information>
			var oFromDate = dt.format(sFromDate); // returns: "01/08/2020"
			var sToDate = oObject.EnddaCurr;
			var oToDate = dt.format(sToDate);
			this.TCOIND = oObject.TCOIND;
			this.AppPernr = oObject.AppPernr;

			this.getView().byId("employeeInput").setValue(oObject.Pernr);
			this.getView().byId("EmpName").setValue(oObject.EmpName);
			this.getView().byId("EmpType").setValue(oObject.EmployeeType);
			var empType = oObject.EmpGroup;
			var refValue = oObject.Refer;
			if (refValue === "1") {
				reftext = "No";
			} else if (refValue === "2") {
				reftext = "Yes";
			} else {
				reftext = "";
			}
			if (empType === "4") {
				this.getView().byId("refLabel").setVisible(true);
				this.getView().byId("Ref").setVisible(true);

				this.getView().byId("Ref").setValue(reftext);
			} else {
				this.getView().byId("refLabel").setVisible(false);
				this.getView().byId("Ref").setVisible(false);
			}
			this.getView().byId("begDate").setValue("");
			this.getView().byId("endDate").setValue("");
			this.getView().byId("Justification").clearSelection();
			this.getView().byId("JustText").setValue("");
			this.getView().byId("currPost").setValue(oObject.Post);
			this.getView().byId("currPostCode").setValue(oObject.JobIdCurr);
			this.getView().byId("currPosStat").setValue(oObject.PosType);
			this.getView().byId("currJobTitle").setValue(oObject.JobTitleCurr);
			this.getView().byId("posStDt").setValue(oFromDate);
			this.getView().byId("posEndDt").setValue(oToDate);
			this.getView().byId("currDept").setValue(oObject.DeptCurr);
			this.getView().byId("currPay").setValue(oObject.PayScale);
			this.getView().byId("cntrlArea").setValue(oObject.CareaCurr);
			this.getView().byId("currCC").setValue(oObject.CcCurr);
			this.getView().byId("currWS").setValue(oObject.ScheduCur);
			this.getView().byId("currWL").setValue(oObject.LocCur);
			this.getView().byId("currLS").setValue(oObject.AppName);
			this.getView().byId("currBaseSal").setValue(oObject.AnnBase);

			if (aContexts && aContexts.length) {
				MessageToast.show(this.getView().getModel("i18n").getResourceBundle().getText("youCh") + oObject.EmpName);

			}
		},
		handlePostSelFrag: function(oEvent) {
			// reset the filter

			var oBinding = oEvent.getSource().getBinding("items");
			oBinding.filter([]);

			var aContexts = oEvent.getParameter("selectedContexts");
			var oObject = aContexts[0].getObject();

			var dt = DateFormat.getDateTimeInstance({
				pattern: "yyyy-MM-dd"
			});

			var sFromDate = oObject.BegdaNew; // returns: Sat Aug 01 2020 00:00:00 <timezone information>
			var oFromDate = dt.format(sFromDate); // returns: "01/08/2020"
			var sToDate = oObject.EnddaNew;
			var oToDate = dt.format(sToDate);

			var sPosition = oObject.Position;
			var sName = oObject.OCCName;
			var sPernr = oObject.OCCPernr;
			var occMsg = this.getView().getModel("i18n").getResourceBundle().getText("posOccMsg", [sPosition, sPernr, sName]);

			var oBegda = this.byId("begDate").getDateValue();
			var gmtHours = -oBegda.getTimezoneOffset() / 60;
			var oBegdaGMT = new Date(oBegda.getTime() + 60 * 60 * gmtHours * 1000);

			if (oObject.OCCIND === "X") {
				MessageBox.information(occMsg);
			} else {
				this.getView().byId("Position").setValue(oObject.Position);
				this.getView().byId("newPostCode").setValue(oObject.JobId);
				this.getView().byId("supPernr").setValue(oObject.SupPernr);
				this.getView().byId("posStat").setValue(oObject.PosType);
				this.getView().byId("JobTitle").setValue(oObject.JobTitle);
				this.getView().byId("newPosStDt").setValue(oFromDate);
				this.getView().byId("newPosEndDt").setValue(oToDate);
				this.getView().byId("Depart").setValue(oObject.Department);
				this.getView().byId("cntrlAreaNew").setValue(oObject.Carea);
				this.getView().byId("cc").setValue(oObject.Cc);
				this.payScaleLoad(oObject.Position, oBegdaGMT);
				this.getView().byId("BaseSal").setValue("");
				this.getView().byId("WS").setValue(oObject.Schedule);
				this.getView().byId("WL").setValue(oObject.Location);
				this.getView().byId("LS").setValue(oObject.AppName);

				if (aContexts && aContexts.length) {
					MessageToast.show(this.getView().getModel("i18n").getResourceBundle().getText("youCh") + oObject.Position);
				}
			}

		},
		payScaleLoad: function(position, oBegda) {
			var aFilter = [];
			aFilter.push(new sap.ui.model.Filter('Position', 'EQ', position));
			aFilter.push(new sap.ui.model.Filter('Date', 'EQ', oBegda));
			this.getView().byId("PayScale").setValue(null);
			this.getView().byId("PayScale").getBinding("items").filter(aFilter);
		},
		/*	onAddTrip: function(oEvent) {

				//var aData = sap.ui.core.Fragment.byId("tLocFrag", "tripLoc").getBinding("items").getModel("TripLocModel").getData().tripLoc;
				var oTable = this.getView().byId("PMFTable");

				if (this.getView().byId("selTtype").getSelectedItem().getText() === "INTERNAL") {
					var oFrom = sap.ui.core.Fragment.byId("tLocFrag", "depCity").getSelectedItem().getText();
					var oTo = sap.ui.core.Fragment.byId("tLocFrag", "desCity").getSelectedItem().getText();
					var oSrcCountry = "KZ";
					var oDesCountry = "KZ";
				} else {
					var oFrom = sap.ui.core.Fragment.byId("tLocFrag", "depPlace").getValue();
					var oTo = sap.ui.core.Fragment.byId("tLocFrag", "desPlace").getValue();
					var oSrcCountry = sap.ui.core.Fragment.byId("tLocFrag", "CountrySrc").getSelectedItem().getKey();
					var oDesCountry = sap.ui.core.Fragment.byId("tLocFrag", "CountryDest").getSelectedItem().getKey();
				}
				var oFromDate = sap.ui.core.Fragment.byId("tLocFrag", "depDate").getValue();
				var oToDate = sap.ui.core.Fragment.byId("tLocFrag", "desDate").getValue();
				//var oModel = oTable.getModel();
				var aData = oTable.getBinding("items").getModel().getData().TripPoints;
				aData.push({
					"SrcCountry": oSrcCountry,
					"DesCountry": oDesCountry,
					"Departure": oFrom,
					"Destination": oTo,
					"DepDate": oFromDate,
					"DestDate": oToDate
				});
				// oModel.setProperty("/data", aData);

				var oTabModel = oTable.getModel("PMFDetailsModel");
				oTabModel.updateBindings();
				//console.log(oTable);
				this._oLSDialog.close();

			},*/

		/* Start of -> Changes for Task 5236951 - Redundant 'Add' step -- Commenting the code for delete */
		/*	onDelTrip: function(oEvent) {
				var oTable = this.getView().byId("PMFTable");
				var oSelect = oTable.getSelectedContextPaths();
				var oFullData = oTable.getModel("PMFDetailsModel").getData().EmpPoints;
				var sIndex = oSelect[0].split("/")[2];

				oFullData.splice(sIndex, 1);
				var oTabModel = oTable.getModel("PMFDetailsModel");
				oTabModel.updateBindings();

				if (oFullData.length === 0) {
					this.getView().byId("subBtn").setEnabled(false);
				}
			},*/
		/* End of -> Changes for Task 5236951 - Redundant 'Add' step -- Commenting the code for delete */

		/* Start of -> Changes for Task 5236951 - Redundant 'Add' step -- Commenting the code for Add data in Table */
		/*	onAddEmp: function(oEvent) {

				//var aData = sap.ui.core.Fragment.byId("tLocFrag", "tripLoc").getBinding("items").getModel("TripLocModel").getData().tripLoc;
				var oTable1 = this.getView().byId("PMFTable");

				var oFromDate = this.getView().byId("begDate").getValue();
				var oToDate = this.getView().byId("endDate").getValue();
				var oBaseSal = this.getView().byId("BaseSal").getValue();
				var poFromDate = this.getView().byId("posStDt").getValue();
				var poToDate = this.getView().byId("posEndDt").getValue();
				var newFromDate = this.getView().byId("newPosStDt").getValue();
				var newToDate = this.getView().byId("newPosEndDt").getValue();
				var posCheck = this.getView().byId("Position").getValue();
				var oFloatFormat = NumberFormat.getFloatInstance();

				var sFromDate;
				var sToDate;
				var pFromDate; //Current Position From Date
				var pToDate; //Current Position To Date
				var nFromDate; //New Position From Date
				var nToDate; //New Position End Date

				if (newFromDate === null || newFromDate === "" || newFromDate === undefined) {
					nFromDate = null;
				} else {
					nFromDate = newFromDate;
				}

				if (newToDate === null || newToDate === "" || newToDate === undefined) {
					nToDate = null;
				} else {
					nToDate = newToDate;
				}

				if (poFromDate === null || poFromDate === "" || poFromDate === undefined) {
					pFromDate = null;
				} else {
					pFromDate = poFromDate;
				}

				if (poToDate === null || poToDate === "" || poToDate === undefined) {
					pToDate = null;
				} else {
					pToDate = poToDate;
				}

				if (oToDate !== "") {
					if (oToDate < oFromDate) {
						sap.m.MessageToast.show(this.getView().getModel("i18n").getResourceBundle().getText("stDtMsg"));
						return;
					}

				}

				// if (oFromDate.lastIndexOf(":") > oFromDate.indexOf(":")) {
				// 	sFromDate = oFromDate.substring(0, 10);
				// }

				if (oToDate === null || oToDate === "" || oToDate === undefined) {
					sap.m.MessageToast.show(this.getView().getModel("i18n").getResourceBundle().getText("selEndDate"));
					return;
				} else

				// if (oToDate.lastIndexOf(":") > oToDate.indexOf(":")) {
				// 	sToDate = oToDate.substring(0, 10);
				// }

				if (oFromDate === "") { //QJTJ
					sap.m.MessageToast.show(this.getView().getModel("i18n").getResourceBundle().getText("plsEntStDt"));
					return;
				}

				if (oBaseSal.length > 16) {
					sap.m.MessageToast.show(this.getView().getModel("i18n").getResourceBundle().getText("ValueExceed"));
					return;
				}
				//var oModel = oTable.getModel();
				<!--QXYO
				// var sTemp = oFromDate.toString().split("/");
				// var sFromDate = sTemp[1] + "/" + sTemp[0] + "/" + sTemp[2];
				// if (oToDate !== "") // QJTJ
				// {
				// 	sTemp = oToDate.toString().split("/");
				// 	sToDate = sTemp[1] + "/" + sTemp[0] + "/" + sTemp[2];
				// } -->
				//QXYO
				// var sBB = this.getView().byId("BB").getState();
				// if (sBB) {
				// 	var sBBtext = "Base Business";
				// } else {
				// 	var sBBtext = "FGP";
				// }
				var itemsel = this.getView().byId("Justification").getSelectedItems();
				if (itemsel.length === 0) {
					sap.m.MessageToast.show(this.getView().getModel("i18n").getResourceBundle().getText("plsEntResCh"));
					return; //QJTJ
				} else {
					var sJustification = "";
					//var sTemp1 = "";
					for (var i = 0; i < itemsel.length; i++) {
						if (i === 0) {
							sJustification = itemsel[i].getText();
						} else {
							sJustification = sJustification + "," + itemsel[i].getText();

						}
						var that = this;
						//if (itemsel[i].getText() === that.posTemp.REASON) {
						if (nToDate < oToDate) {
							var newPosEndDate = this.getView().byId("newPosEndDt").getValue();
							var dateMsg = newPosEndDate.substring(8, 10) + '.' + newPosEndDate.substring(5, 7) + '.' + newPosEndDate.substring(0, 4);
							sap.m.MessageToast.show(this.getView().getModel("i18n").getResourceBundle().getText("tempMovMsg", [posCheck, dateMsg]));
							return;
						}
						//}

					}
				}

				if (posCheck === "" || posCheck === null || posCheck === undefined) {
					sap.m.MessageToast.show(this.getView().getModel("i18n").getResourceBundle().getText("plsSelPos"));
					return;
				}
				//var aData = oTable1.getBinding("items").getModel("PMFDetailModel").getData().EmpPoints;
				var aData = oTable1.getBinding("items").getModel("PMFDetailsModel").getData().EmpPoints;

				// for (var j = 0; j < aData.length; j++) {
				// 	if (this.getView().byId("employeeInput").getValue() === aData[j].Pernr) {
				// 		var emp = this.getView().byId("employeeInput").getValue();
				// 		sap.m.MessageToast.show("Entry for employee :" + emp + " already  exists below. Delete to add new.");
				// 		return;
				// 	}
				// }

				if (aData.length > 0) {
					sap.m.MessageToast.show(this.getView().getModel("i18n").getResourceBundle().getText("cantAdd"));
					return;
				}

				aData.push({
					//			"MovementId":   ,
					"Pernr": this.getView().byId("employeeInput").getValue(),
					"SupPernr": this.getView().byId("supPernr").getValue(),
					//"AttemptNo":   ,
					//"Initiator":   ,
					"CCIND": "",
					"TCOIND": this.TCOIND,
					"EmpName": this.getView().byId("EmpName").getValue(),
					"EmployeeType": this.getView().byId("EmpType").getValue(),
					//"EmpType":   ,
					//"BB": sBBtext,
					"Begda": oFromDate,
					"Endda": oToDate,
					"Post": this.getView().byId("currPost").getValue(),
					"Postype": this.getView().byId("currPosStat").getValue(),
					"JobTitleCurr": this.getView().byId("currJobTitle").getValue(),
					"BegdaCurr": pFromDate,
					"EnddaCurr": pToDate,
					"DeptCurr": this.getView().byId("currDept").getValue(),
					"CcCurr": this.getView().byId("currCC").getValue(),
					"ScheduCur": this.getView().byId("currWS").getValue(),
					"PayScaleCur": this.getView().byId("currPay").getValue(),
					"LocCur": this.getView().byId("currWL").getValue(),
					"AppNameCur": this.getView().byId("currLS").getValue(),
					"AnnBaseCurr": this.getView().byId("currBaseSal").getValue(),
					"PostNew": this.getView().byId("Position").getValue(),
					"PosType": this.getView().byId("posStat").getValue(),
					"BegdaNew": nFromDate,
					"EnddaNew": nToDate,
					"JobTitleNew": this.getView().byId("JobTitle").getValue(),
					"DeptNew": this.getView().byId("Depart").getValue(),
					"CcNew": this.getView().byId("cc").getValue(),
					"ScheduNew": this.getView().byId("WS").getValue(),
					"PayScaleNew": this.getView().byId("PayScale").getValue(),
					"AnnBaseNew": this.getView().byId("BaseSal").getValue(),
					"LocNew": this.getView().byId("WL").getValue(),
					"AppNameNew": this.getView().byId("LS").getValue(),
					"Justification": sJustification,
					"Refer": this.getView().byId("Ref").getValue(),
					"reason": this.getView().byId("JustText").getValue()
				});

				//"WorkflowStatus";

				this.getView().byId("subBtn").setEnabled(true);
				oTable1.getBinding("items").refresh(true);
				//	var oTabModel = oTable1.getModel();
				//	oTabModel.refresh();
				//	oTabModel.updateBindings();

			},*/
		/* End of -> Changes for Task 5236951 - Redundant 'Add' step -- Commenting the code for Add data in Table */

		handleValueHelpPosition: function() {

			var oView = this.getView();
			if (!this._oESDialogP) {
				this._oESDialogP = sap.ui.xmlfragment("tPmffrag1", "tco.pmfApprove.view.Position", this);
				oView.addDependent(this._oESDialogP);
			}
			this._oESDialogP.open();
			/*	if (!this._oValueHelpDialog) {
					Fragment.load({
						name: "sap.m.sample.TableSelectDialog.ValueHelp",
						controller: this
					}).then(function (oValueHelpDialog) {
						this._oValueHelpDialog = oValueHelpDialog;
						this.getView().addDependent(this._oValueHelpDialog);
						this._configValueHelpDialog();
						this._oValueHelpDialog.open();
					}.bind(this));
				} else {
					this._configValueHelpDialog();
					this._oValueHelpDialog.open();
				}*/
		},
		handleValueHelp: function() {

			var oView = this.getView();
			if (!this._oESDialog) {
				this._oESDialog = sap.ui.xmlfragment("tPmffrag", "tco.pmfApprove.view.Employee", this);
				oView.addDependent(this._oESDialog);
			}
			this._oESDialog.open();
			/*	if (!this._oValueHelpDialog) {
					Fragment.load({
						name: "sap.m.sample.TableSelectDialog.ValueHelp",
						controller: this
					}).then(function (oValueHelpDialog) {
						this._oValueHelpDialog = oValueHelpDialog;
						this.getView().addDependent(this._oValueHelpDialog);
						this._configValueHelpDialog();
						this._oValueHelpDialog.open();
					}.bind(this));
				} else {
					this._configValueHelpDialog();
					this._oValueHelpDialog.open();
				}*/
		},
		onChange: function(oEvent) {
			var newval = oEvent.getParameter("newValue");
			var key = oEvent.getSource().getSelectedItem();

			if (newval !== "" && key === null) {
				oEvent.getSource().setValue("");
				oEvent.getSource().setValueState("Error");
				oEvent.getSource().setValueStateText(this.getView().getModel("i18n").getResourceBundle().getText("dropDownVal"));
			} else {
				oEvent.getSource().setValueState("None");
			}

		},
		onChangePurpose: function(oEvent) {
			var that = this;
			var key = oEvent.getSource().getSelectedItems();

			for (var i = 0; i <= key.length; i++) {

				if (key[i].getText() === that.posTemp.REASON) {
					that.getView().byId("endDate").setValue("");
				} else {

					that.getView().byId("endDate").setDateValue(new Date("9999-12-31T00:00:00.000Z"));
				}

			}
		}

	});
});
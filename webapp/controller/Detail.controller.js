sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/core/Core",
	"sap/ui/layout/HorizontalLayout",
	"sap/ui/layout/VerticalLayout",
	"sap/m/Dialog",
	"sap/m/DialogType",
	"sap/m/Button",
	"sap/m/ButtonType",
	"sap/m/Label",
	"sap/m/MessageToast",
	"sap/m/MessageBox",
	"sap/m/Text",
	"sap/m/TextArea",
	"sap/ui/model/json/JSONModel",
	'sap/ui/model/Filter',
	'sap/ui/model/FilterOperator',
	"sap/ui/core/format/DateFormat",
	"sap/m/BusyDialog"
], function(Controller, Core, HorizontalLayout, VerticalLayout, Dialog, DialogType, Button, ButtonType, Label, MessageToast, MessageBox,
	Text,
	TextArea, JSONModel, Filter, FilterOperator, DateFormat, BusyDialog) {
	"use strict";

	return Controller.extend("tco.pmfApprove.controller.Detail", {
		onInit: function() {
			this.oBusy = new BusyDialog();
			this.oBusy.setBusyIndicatorDelay(0);
			this.oOwnerComponent = this.getOwnerComponent();
			this.posLoaded = "false";
			this.oRouter = this.oOwnerComponent.getRouter();
			this.oModel = this.oOwnerComponent.getModel();

			this.getOwnerComponent().getService("ShellUIService").then(function(oShellService) {
				oShellService.setBackNavigation(function() {
					//either do nothing to disable it, or add your own nav back logic for having the navigation
					//window.history.go(-1);
				});
			});

			var oObjectPage = this.getView().byId("ObjectPageLayout"),
				bCurrentShowFooterState = oObjectPage.getShowFooter();

			oObjectPage.setShowFooter(!bCurrentShowFooterState);
			var oComponentData = this.oOwnerComponent.getComponentData();

			if (oComponentData && oComponentData.startupParameters.WI_ID !== undefined) {
				this.WI_ID = oComponentData.startupParameters.WI_ID[0];
			}

			if (oComponentData && oComponentData.startupParameters.APP_TYP !== undefined) {
				this.APP_TYP = oComponentData.startupParameters.APP_TYP[0];
				if (this.APP_TYP === "HR_BP") {
					this.getView().byId("updBtn").setVisible(true);
					this.getView().byId("PayScale").setEditable(true);
					this.getView().byId("BaseSal").setEditable(true);

				}
				if (this.APP_TYP === "BP_MN" || this.APP_TYP === "TR_TE") {
					this.getView().byId("retBtn").setVisible(true);
				}
			}

			if (oComponentData && oComponentData.startupParameters.MOVE_ID !== undefined) {
				this.MOVE_ID = oComponentData.startupParameters.MOVE_ID[0];
				this.loadApprovalData(this.MOVE_ID);
				this.handleFullScreen();
			}

			//this.oRouter.getRoute("master").attachPatternMatched(this._onRequestMatched, this);
			//this.oRouter.getRoute("detail").attachPatternMatched(this._onRequestMatched, this);

			//EditModel
			var oEditModel = new sap.ui.model.json.JSONModel();
			var oEditData = {
				"flag": "true"
			};
			oEditModel.setData(oEditData);
			this.getView().setModel(oEditModel, "editModel");

			//mock data fror approver screen data
			var data = {
				JobTitleCurr: "SAP"
			};
			var oModel1 = new sap.ui.model.json.JSONModel(data); // Only set data here.
			this.getView().setModel(oModel1, "data"); // set the alias here

			var that = this;
			var oModel = this.getOwnerComponent().getModel("TripModel");
			var sPath1 = "/ety_PositionSet";
			var oPosJsonModel = new sap.ui.model.json.JSONModel();
			oModel.read(sPath1, {

				success: function(oData1, oResponse1) {
					that.posLoaded = "true";
					that.getView().byId("Position").setBusy(false);
					oPosJsonModel.setData(oData1);
					that.getView().setModel(oPosJsonModel, "POSMODEL");
					that.getOwnerComponent().setModel(oPosJsonModel, "POSMODEL");

				},
				error: function(oError, oResponse1) {
					
						that.getView().byId("Position").setBusy(false);

				}

			});

		},

		loadApprovalData: function(MOVE_ID) {
			var that = this;
			var oModel = this.getOwnerComponent().getModel("TripModel");
			var oJsonModel = new JSONModel();

			var sUri = "/ety_DetailsSet('" + MOVE_ID + "')";
			oModel.read(sUri, {

				success: function(oData, oResponse) {
					that.payscaleold = oData.PayScaleNew;
					that.annbaseold = oData.AnnBaseNew;
					var positionID = oData.PostNew,
						oBegda = oData.Begda,
						gmtHours = -oBegda.getTimezoneOffset()/60,
						oBegdaGMT = new Date(oBegda.getTime() + 60 * 60 * gmtHours * 1000);
					that.payScaleLoad(positionID, oBegdaGMT);

					oJsonModel.setData(oData);
					that.getOwnerComponent().getModel("files").read("/FilesSet", {
					 	filters: [
					 		new Filter("Pernr","EQ", oData.Pernr),
					 		new Filter("Classname","EQ", "ZPMF"),
		                    new Filter("ZzUnqId","EQ", oData.MovementId)
		                ],
		                success: function(Data) {
		                	that.getView().getModel("DetailModel").setProperty("/files", Data.results);
		                },
		                error: function() {
		                }
					 });
					that.getView().setModel(oJsonModel, "DetailModel");

					that.handleApprovalCommentVis();

					//that.getOwnerComponent().setModel(oJsonModel,"DetailModel");
					//that.getView().getModel("DetailModel").updateBindings(true);
				}.bind(this),
				error: function(oError, oResponse) {

				}
			});
		},
		handleApprovalCommentVis: function() {

			var oDataMain = this.getView().getModel("DetailModel").getData();

			if (oDataMain.REJIND === 'X') {
				this.getView().byId("retBtn").setEnabled(false);
				this.getView().byId("appr").setEnabled(false);
				this.getView().byId("rejBtn").setEnabled(false);
				this.getView().byId("updBtn").setEnabled(false);
			}

			if (oDataMain.LineComm !== "" && oDataMain.LineComm !== null && oDataMain.LineComm !== undefined) {
				this.getView().byId("LineCommLbl").setVisible(true);
				this.getView().byId("LineComm").setVisible(true);
			}
			if (oDataMain.LineEname !== "" && oDataMain.LineEname !== null && oDataMain.LineEname !== undefined) {
				this.getView().byId("LineEnameLbl").setVisible(true);
				this.getView().byId("LineDatLbl").setVisible(true);
				this.getView().byId("LineEname").setVisible(true);
				this.getView().byId("LineDat").setVisible(true);
			}

			if (oDataMain.HRBPComm !== "" && oDataMain.HRBPComm !== null && oDataMain.HRBPComm !== undefined) {

				this.getView().byId("HRBPCommLbl").setVisible(true);
				this.getView().byId("HRBPComm").setVisible(true);
			}
			if (oDataMain.HRBPPer !== "" && oDataMain.HRBPPer !== null && oDataMain.HRBPPer !== undefined) {

				this.getView().byId("HRBPEnameLbl").setVisible(true);
				this.getView().byId("HRBPEname").setVisible(true);
				this.getView().byId("HRBPDatLbl").setVisible(true);
				this.getView().byId("HRBPDat").setVisible(true);
			}

			if (oDataMain.BPMNComm !== "" && oDataMain.BPMNComm !== null && oDataMain.BPMNComm !== undefined) {

				this.getView().byId("BPMNCommLbl").setVisible(true);
				this.getView().byId("BPMNComm").setVisible(true);
			}
			if (oDataMain.BPMNPer !== "" && oDataMain.BPMNPer !== null && oDataMain.BPMNPer !== undefined) {

				this.getView().byId("BPMNEnameLbl").setVisible(true);
				this.getView().byId("BPMNEname").setVisible(true);
				this.getView().byId("BPMNDatLbl").setVisible(true);
				this.getView().byId("BPMNDat").setVisible(true);
			}

			if (oDataMain.TRTEComm !== "" && oDataMain.TRTEComm !== null && oDataMain.TRTEComm !== undefined) {

				this.getView().byId("TRTECommLbl").setVisible(true);
				this.getView().byId("TRTEComm").setVisible(true);
			}
			if (oDataMain.TRTEPer !== "" && oDataMain.TRTEPer !== null && oDataMain.TRTEPer !== undefined) {
				
				this.getView().byId("TRTEEnameLbl").setVisible(true);
				this.getView().byId("TRTEEname").setVisible(true);
				this.getView().byId("TRTEDatLbl").setVisible(true);
				this.getView().byId("TRTEDat").setVisible(true);
			}

			if (oDataMain.HRSPComm !== "" && oDataMain.HRSPComm !== null && oDataMain.HRSPComm !== undefined) {

				this.getView().byId("HRSPCommLbl").setVisible(true);
				this.getView().byId("HRSPComm").setVisible(true);
			}
			if (oDataMain.HRSPPer !== "" && oDataMain.HRSPPer !== null && oDataMain.HRSPPer !== undefined) {

				this.getView().byId("HRSPEnameLbl").setVisible(true);
				this.getView().byId("HRSPEname").setVisible(true);
				this.getView().byId("HRSPDatLbl").setVisible(true);
				this.getView().byId("HRSPDat").setVisible(true);
			}
			if (oDataMain.RETComm !== "" && oDataMain.RETComm !== null && oDataMain.RETComm !== undefined) {
				this.getView().byId("RetCommLbl").setVisible(true);
				this.getView().byId("RetComm").setVisible(true);
			}
			if (oDataMain.RETPer !== "" && oDataMain.RETPer !== null && oDataMain.RETPer !== undefined) {
				this.getView().byId("RetEnameLbl").setVisible(true);
				this.getView().byId("RetEname").setVisible(true);
				this.getView().byId("RetDatLbl").setVisible(true);
				this.getView().byId("RetDat").setVisible(true);
			}
			if (oDataMain.Refer !== "" && oDataMain.Refer !== null && oDataMain.Refer !== undefined && oDataMain.EmpType ===
				"Contractors (agency)") {
				var refValue = oDataMain.Refer;
				var reftext = "";

				if (refValue === "1") {
					reftext = "No";
				} else if (refValue === "2") {
					reftext = "Yes";
				} else {
					reftext = "";
				}
				this.getView().byId("refLabel").setVisible(true);
				this.getView().byId("Ref").setVisible(true);

				this.getView().byId("Ref").setValue(reftext);
			}

		},

		_onRequestMatched: function(oEvent) {

			this._request = oEvent.getParameter("arguments").request || this._request || "0";
			//var oModel = this.getOwnerComponent().getModel("DetailModel");

			this.getView().bindElement({
				path: "/Request",
				model: "DetailModel"

			});

		},

		onEditToggleButtonPress: function() {
			var oObjectPage = this.getView().byId("ObjectPageLayout"),
				bCurrentShowFooterState = oObjectPage.getShowFooter();

			oObjectPage.setShowFooter(!bCurrentShowFooterState);
		},

		handleFullScreen: function() {
			//var sNextLayout = this.oModel.getProperty("/actionButtonsInfo/midColumn/fullScreen");
			this.oRouter.navTo("detail", {
				layout: "MidColumnFullScreen",
				request: "0"
			});
		},

		handleExitFullScreen: function() {
			var sNextLayout = this.oModel.getProperty("/actionButtonsInfo/midColumn/exitFullScreen");
			this.oRouter.navTo("detail", {
				layout: sNextLayout,
				request: this._request
			});
		},

		handleClose: function() {
			var sNextLayout = this.oModel.getProperty("/actionButtonsInfo/midColumn/closeColumn");
			this.oRouter.navTo("master", {
				layout: sNextLayout
			});
		},

		onExit: function() {
			this.oRouter.getRoute("master").detachPatternMatched(this._onRequestMatched, this);
			this.oRouter.getRoute("detail").detachPatternMatched(this._onRequestMatched, this);
		},

		onReturn: function() {
			if (!this.oReturnDialog) {
				this.oReturnDialog = new Dialog({
					type: DialogType.Message,
					title: this.getView().getModel("i18n").getResourceBundle().getText("Confirm"),
					content: [
						new Label({
							text: this.getView().getModel("i18n").getResourceBundle().getText("retConf"),
							labelFor: "ReturnNote"
						}),
						new TextArea("ReturnNote", {
							width: "100%",
							placeholder: this.getView().getModel("i18n").getResourceBundle().getText("retNote"),
							liveChange: function(oEvent) {
								var sText = oEvent.getParameter("value");
								this.oReturnDialog.getBeginButton().setEnabled(sText.length > 0);
							}.bind(this)
						})
					],
					beginButton: new Button({
						type: ButtonType.Emphasized,
						text: this.getView().getModel("i18n").getResourceBundle().getText("Return"),
						enabled: false,
						press: function() {
							var sText = Core.byId("ReturnNote").getValue();
							this.fnReturnAction("Retuned", sText);
							//MessageToast.show("Request Returned with Comments:  " + sText);
							this.oReturnDialog.close();
						}.bind(this)
					}),
					endButton: new Button({
						text: this.getView().getModel("i18n").getResourceBundle().getText("Cancel"),
						press: function() {
							this.oReturnDialog.close();
						}.bind(this)
					})
				});
			}

			this.oReturnDialog.open();
		},
		fnApprovalAction: function(Approval, sComment) {

			var that = this;
			var WI_ID = that.WI_ID;
			var MOVE_ID = that.MOVE_ID;
			var APP_TYP = that.APP_TYP;

			var oBegdaCurr = "";
			var oEnddaCurr = "";

			var oBegdaNew = "";
			var oEnddaNew = "";

			var oEntityData = {};
			var oDataMain = this.getView().getModel("DetailModel").getData();

			var dt = DateFormat.getDateTimeInstance({
				pattern: "yyyy-MM-dd"
			});

			var sBegda = oDataMain.Begda;
			var oBegda = dt.format(sBegda) + "T00:00";
			var sEndda = oDataMain.Endda;
			var oEndda = dt.format(sEndda) + "T00:00";

			var sBegdaCurr = oDataMain.BegdaCurr;
			if (sBegdaCurr === "" || sBegdaCurr === null || sBegdaCurr === undefined) {
				oBegdaCurr = null;
			} else {
				oBegdaCurr = dt.format(sBegdaCurr) + "T00:00";
			}

			var sEnddaCurr = oDataMain.EnddaCurr;
			if (sEnddaCurr === "" || sEnddaCurr === null || sEnddaCurr === undefined) {
				oEnddaCurr = null;
			} else {
				oEnddaCurr = dt.format(sEnddaCurr) + "T00:00";
			}

			var sBegdaNew = oDataMain.BegdaNew;
			if (sBegdaNew === "" || sBegdaNew === null || sBegdaNew === undefined) {
				oBegdaNew = null;
			} else {
				oBegdaNew = dt.format(sBegdaNew) + "T00:00";
			}

			var sEnddaNew = oDataMain.EnddaNew;
			if (sEnddaNew === "" || sEnddaNew === null || sEnddaNew === undefined) {
				oEnddaNew = null;
			} else {
				oEnddaNew = dt.format(sEnddaNew) + "T00:00";
			}
			oEntityData.Pernr = oDataMain.Pernr;
			oEntityData.SupPernr = oDataMain.SupPernr;
			oEntityData.MovementId = MOVE_ID;
			oEntityData.TOP_WI_ID = oDataMain.TOP_WI_ID;
			oEntityData.Initiator = oDataMain.Initiator;
			oEntityData.WorkflowStatus = "";
			oEntityData.WI_ID = WI_ID;
			oEntityData.PAYIND = oDataMain.PAYIND;
			oEntityData.EmpName = oDataMain.EmpName;
			oEntityData.EmpType = oDataMain.EmpType;
			oEntityData.TCOIND = oDataMain.TCOIND;
			oEntityData.CCIND = oDataMain.CCIND;
			oEntityData.Begda = oBegda;
			oEntityData.Endda = oEndda;
			oEntityData.Post = oDataMain.Post;
			oEntityData.PosTypeCurr = oDataMain.PosTypeCurr;
			oEntityData.JobTitleCurr = oDataMain.JobTitleCurr;
			oEntityData.BegdaCurr = oBegdaCurr;
			oEntityData.EnddaCurr = oEnddaCurr;
			oEntityData.DeptCurr = oDataMain.DeptCurr;
			oEntityData.CareaCurr = oDataMain.CareaCurr;
			oEntityData.CcCurr = oDataMain.CcCurr;
			oEntityData.ScheduCur = oDataMain.ScheduCur;
			oEntityData.PayScaleCur = oDataMain.PayScaleCur;
			oEntityData.LocCur = oDataMain.LocCur;
			oEntityData.AppNameCur = oDataMain.AppNameCur;
			oEntityData.AnnBaseCurr = oDataMain.AnnBaseCurr;

			if (APP_TYP === "HR_BP") {
				oEntityData.PostNew = this.getView().byId("Position").getValue();
				oEntityData.PosTypeNew = this.getView().byId("posStat").getValue();
				oEntityData.JobTitleNew = this.getView().byId("JobTitle").getValue();
				oEntityData.BegdaNew = oBegdaNew;
				oEntityData.EnddaNew = oEnddaNew;
				oEntityData.DeptNew = this.getView().byId("Depart").getValue();
				oEntityData.CareaNew = this.getView().byId("cntrlAreaNew").getValue();
				oEntityData.CcNew = this.getView().byId("cc").getValue();
				oEntityData.ScheduNew = this.getView().byId("WS").getValue();
				oEntityData.PayScaleNew = this.getView().byId("PayScale").getValue();
				oEntityData.AnnBaseNew = this.getView().byId("BaseSal").getValue();
				oEntityData.LocNew = this.getView().byId("WL").getValue();
				oEntityData.AppNameNew = this.getView().byId("LS").getValue();
				oEntityData.PAYIND = "";
			/*	if (oEntityData.PayScaleNew !== that.payscaleold ||
					oEntityData.AnnBaseNew !== that.annbaseold) {
					oEntityData.PAYIND = "X";
				}*/

			} else {

				oEntityData.PostNew = oDataMain.PostNew;
				oEntityData.PosTypeNew = oDataMain.PosTypeNew;
				oEntityData.JobTitleNew = oDataMain.JobTitleNew;
				oEntityData.BegdaNew = oBegdaNew;
				oEntityData.EnddaNew = oEnddaNew;
				oEntityData.DeptNew = oDataMain.DeptNew;
				oEntityData.CareaNew = oDataMain.CareaNew;
				oEntityData.CcNew = oDataMain.CcNew;
				oEntityData.ScheduNew = oDataMain.ScheduNew;
				oEntityData.PayScaleNew = oDataMain.PayScaleNew;
				oEntityData.AnnBaseNew = oDataMain.AnnBaseNew;
				oEntityData.LocNew = oDataMain.LocNew;
				oEntityData.AppNameNew = oDataMain.AppNameNew;

			}
			oEntityData.Justification = oDataMain.Justification;
			oEntityData.Refer = oDataMain.Refer;
			oEntityData.Reason = oDataMain.Reason;
			oEntityData.Active = oDataMain.Active;

			if (APP_TYP === "HR_BP") {
				oDataMain.HRBPComm = sComment;
			}else if (APP_TYP === "BP_MN") {
				oDataMain.BPMNComm = sComment;
			}else if (APP_TYP === "TR_TE") {
				oDataMain.TRTEComm = sComment;
			}else if (APP_TYP === "HR_SP") {
				oDataMain.HRSPComm = sComment;
			}else{
				oDataMain.LineComm = sComment;
			}
			oEntityData.TRTEComm = oDataMain.TRTEComm;
			oEntityData.BPMNComm = oDataMain.BPMNComm;
			oEntityData.HRBPComm = oDataMain.HRBPComm;
			oEntityData.LineComm = oDataMain.LineComm;
			oEntityData.RETComm = oDataMain.RETComm;
			
			oEntityData.CreateDate = oDataMain.CreateDate;

			var oModel = this.getView().getModel("TripModel");
			//make uri
			//var that = this;
			var sUri = "/ety_DetailsSet";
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
							this.oDetails = { MovementId: oEntityData.MovementId, Pernr: oEntityData.Pernr };
							this.byId("UploadCollection").upload();
						}
						MessageBox.success(that.getView().getModel("i18n").getResourceBundle().getText("apprSucc"), {
							actions: [MessageBox.Action.OK],
							emphasizedAction: MessageBox.Action.OK,
							onClose: function(sAction) {
								if (sAction === MessageBox.Action.OK) {
									window.close();
								}
							}
						});
					}.bind(this),
					error: function(oData, oResponse, oError) {
						this.oBusy.close();
						sap.m.MessageBox.information("Error: " + oError);
					}.bind(this)

				});

			oModel.setRefreshAfterChange(false);

			// var oEntityData = {};
			// var oDataMain = this.getOwnerComponent().getModel("DetailModel").getData().Request;
			// oEntityData.Pernr = oDataMain.Pernr;
			// oEntityData.WorkflowId = oDataMain.WorkflowId;
			// oEntityData.MovementId = oDataMain.MovementId;
			// oEntityData.AttemptNo = oDataMain.AttemptNo;
			// oEntityData.CurrentLevel = oDataMain.CurrentLevel;
			// oEntityData.ApproverPernr = oDataMain.ApproverPernr;
			// oEntityData.ApproverName = oDataMain.ApproverName;
			// oEntityData.Status = Approval;
			// oEntityData.AppComment = sComment;

			// //		Odata call	
			// //make uri
			// var oModel = this.getOwnerComponent().getModel("TripModel");
			// var that = this;
			// var sUri = "/ety_approveSet";
			// var oHeaders = {
			// 	"X-Requested-With": "X",
			// 	"Accept": "application/json"
			// };

			// oModel.create(

			// 	sUri, oEntityData
			// 	//{
			// 	//	"d": oEntityData
			// 	//}
			// 	, {
			// 		headers: oHeaders,
			// 		success: function(oData, oResponse) {
			// 			sap.m.MessageToast.show("Status updated as " + sComment);
			// 			window.location.reload();
			// 		},
			// 		error: function(oData, oResponse, oError) {
			// 			sap.m.MessageToast.show("error");
			// 		}

			// 	});

		},
		
		onBeforeUploadStarts: function(oEvent) {
			var oUploadCollection = oEvent.getParameters();
			var sGuid = this.oDetails.MovementId;
			var sPernr = this.oDetails.Pernr;
			var oSlugJSON = {"PERNR": sPernr, "CLASSNAME": "ZPMF", "NAME": oEvent.getParameter("fileName"), "ATTRIBUTES": 'ZZUNQID=' + sGuid };
			var sSlugJSON = JSON.stringify(oSlugJSON);
			var oCustomerHeaderSlug = new sap.m.UploadCollectionParameter({
				name : "slug",
				value : encodeURIComponent(sSlugJSON)
			});
			oUploadCollection.addHeaderParameter(oCustomerHeaderSlug);
			var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
				name : "x-csrf-token",
				value :  this.getOwnerComponent().getModel("TripModel").getSecurityToken()
			});
			oUploadCollection.addHeaderParameter(oCustomerHeaderToken);
	    },
	    
		fnReturnAction: function(Return, sComment) {
			var that = this;
			var oEntityData = {};
			var oDataMain = this.getView().getModel("DetailModel").getData();
			var dt = DateFormat.getDateTimeInstance({
				pattern: "yyyy-MM-dd"
			});
			var oBegdaCurr = "";
			var oEnddaCurr = "";
			var oBegdaNew = "";
			var oEnddaNew = "";
			var sBegda = oDataMain.Begda;
			var oBegda = dt.format(sBegda) + "T00:00";
			var sEndda = oDataMain.Endda;
			var oEndda = dt.format(sEndda) + "T00:00";

			var sBegdaCurr = oDataMain.BegdaCurr;
			if (sBegdaCurr === "" || sBegdaCurr === null || sBegdaCurr === undefined) {
				oBegdaCurr = null;
			} else {
				oBegdaCurr = dt.format(sBegdaCurr) + "T00:00";
			}

			var sEnddaCurr = oDataMain.EnddaCurr;
			if (sEnddaCurr === "" || sEnddaCurr === null || sEnddaCurr === undefined) {
				oEnddaCurr = null;
			} else {
				oEnddaCurr = dt.format(sEnddaCurr) + "T00:00";
			}

			var sBegdaNew = oDataMain.BegdaNew;
			if (sBegdaNew === "" || sBegdaNew === null || sBegdaNew === undefined) {
				oBegdaNew = null;
			} else {
				oBegdaNew = dt.format(sBegdaNew) + "T00:00";
			}

			var sEnddaNew = oDataMain.EnddaNew;
			if (sEnddaNew === "" || sEnddaNew === null || sEnddaNew === undefined) {
				oEnddaNew = null;
			} else {
				oEnddaNew = dt.format(sEnddaNew) + "T00:00";
			}
			oEntityData.Pernr = oDataMain.Pernr;
			oEntityData.SupPernr = oDataMain.SupPernr;
			oEntityData.MovementId = oDataMain.MovementId;
			oEntityData.TOP_WI_ID = oDataMain.TOP_WI_ID;
			oEntityData.RETIND = "X";
			oEntityData.Initiator = oDataMain.Initiator;
			oEntityData.WorkflowStatus = "";
			oEntityData.WI_ID = that.WI_ID;
			oEntityData.EmpName = oDataMain.EmpName;
			oEntityData.EmpType = oDataMain.EmpType;
			oEntityData.TCOIND = oDataMain.TCOIND;
			oEntityData.CCIND = oDataMain.CCIND;
			oEntityData.Begda = oBegda;
			oEntityData.Endda = oEndda;
			oEntityData.Post = oDataMain.Post;
			oEntityData.PosTypeCurr = oDataMain.PosTypeCurr;
			oEntityData.JobTitleCurr = oDataMain.JobTitleCurr;
			oEntityData.BegdaCurr = oBegdaCurr;
			oEntityData.EnddaCurr = oEnddaCurr;
			oEntityData.DeptCurr = oDataMain.DeptCurr;
			oEntityData.CareaCurr = oDataMain.CareaCurr;
			oEntityData.CcCurr = oDataMain.CcCurr;
			oEntityData.ScheduCur = oDataMain.ScheduCur;
			oEntityData.PayScaleCur = oDataMain.PayScaleCur;
			oEntityData.LocCur = oDataMain.LocCur;
			oEntityData.AppNameCur = oDataMain.AppNameCur;
			oEntityData.AnnBaseCurr = oDataMain.AnnBaseCurr;
			oEntityData.PAYIND = oDataMain.PAYIND;
			oEntityData.PostNew = oDataMain.PostNew;
			oEntityData.PosTypeNew = oDataMain.PosTypeNew;
			oEntityData.JobTitleNew = oDataMain.JobTitleNew;
			oEntityData.BegdaNew = oBegdaNew;
			oEntityData.EnddaNew = oEnddaNew;
			oEntityData.DeptNew = oDataMain.DeptNew;
			oEntityData.CareaNew = oDataMain.CareaNew;
			oEntityData.CcNew = oDataMain.CcNew;
			oEntityData.ScheduNew = oDataMain.ScheduNew;
			oEntityData.PayScaleNew = oDataMain.PayScaleNew;
			oEntityData.AnnBaseNew = oDataMain.AnnBaseNew;
			oEntityData.LocNew = oDataMain.LocNew;
			oEntityData.AppNameNew = oDataMain.AppNameNew;
			oEntityData.Justification = oDataMain.Justification;
			oEntityData.Reason = oDataMain.Reason;
			oEntityData.Refer = oDataMain.Refer;
			oEntityData.Active = oDataMain.Active;

			oEntityData.HRSPComm = oDataMain.HRSPComm;
			oEntityData.TRTEComm = oDataMain.TRTEComm;
			oEntityData.BPMNComm = oDataMain.BPMNComm;
			oEntityData.HRBPComm = oDataMain.HRBPComm;
			oEntityData.LineComm = oDataMain.LineComm;
			oEntityData.RETComm = sComment;
			oEntityData.CreateDate = oDataMain.CreateDate;

			var oModel = this.getView().getModel("TripModel");
			//make uri
			//var that = this;
			var sUri = "/ety_DetailsSet";
			var oHeaders = {
				"X-Requested-With": "X",
				"Accept": "application/json"
			};

			oModel.create(

				sUri, oEntityData
				//{
				//	"d": oEntityData
				//}
				, {
					headers: oHeaders,
					success: function(oData, oResponse) {

						MessageBox.success(that.getView().getModel("i18n").getResourceBundle().getText("retSucc"), {
							actions: [MessageBox.Action.OK],
							emphasizedAction: MessageBox.Action.OK,
							onClose: function(sAction) {
								if (sAction === MessageBox.Action.OK) {
									window.close();
								}
							}
						});
					},
					error: function(oData, oResponse, oError) {
						sap.m.MessageBox.information("Error: " + oError);
					}
				});

			oModel.setRefreshAfterChange(false);

		},
		fnRejectAction: function(Rejected, sComment) {
			// var that = this;
			// var MOVE_ID = that.MOVE_ID;
			// var APP_TYP = that.APP_TYP;
			// var oEntityData = {};

			// oEntityData.MovementId = MOVE_ID;
			// oEntityData.APP_TYP = APP_TYP;
			// oEntityData.RejComm = sComment;

			// var oModel = this.getView().getModel("TripModel");

			// var sUri = "/ety_rejectSet";
			// var oHeaders = {
			// 	"X-Requested-With": "X",
			// 	"Accept": "application/json"
			// };

			// oModel.create(

			// 	sUri, oEntityData, {
			// 		headers: oHeaders,
			// 		success: function(oData, oResponse) {

			// 			MessageBox.success(that.getView().getModel("i18n").getResourceBundle().getText("rejSucc"), {
			// 				actions: [MessageBox.Action.OK],
			// 				emphasizedAction: MessageBox.Action.OK,
			// 				onClose: function(sAction) {
			// 					if (sAction === MessageBox.Action.OK) {
			// 						window.close();
			// 					}
			// 				}
			// 			});
			// 		},
			// 		error: function(oData, oResponse, oError) {
			// 			sap.m.MessageBox.information("Error: " + oError);
			// 		}

			// 	});

			var that = this;
			var oEntityData = {};
			var oDataMain = this.getView().getModel("DetailModel").getData();
			var dt = DateFormat.getDateTimeInstance({
				pattern: "yyyy-MM-dd"
			});
			var oBegdaCurr = "";
			var oEnddaCurr = "";
			var oBegdaNew = "";
			var oEnddaNew = "";
			var sBegda = oDataMain.Begda;
			var oBegda = dt.format(sBegda) + "T00:00";
			var sEndda = oDataMain.Endda;
			var oEndda = dt.format(sEndda) + "T00:00";

			var sBegdaCurr = oDataMain.BegdaCurr;
			if (sBegdaCurr === "" || sBegdaCurr === null || sBegdaCurr === undefined) {
				oBegdaCurr = null;
			} else {
				oBegdaCurr = dt.format(sBegdaCurr) + "T00:00";
			}

			var sEnddaCurr = oDataMain.EnddaCurr;
			if (sEnddaCurr === "" || sEnddaCurr === null || sEnddaCurr === undefined) {
				oEnddaCurr = null;
			} else {
				oEnddaCurr = dt.format(sEnddaCurr) + "T00:00";
			}

			var sBegdaNew = oDataMain.BegdaNew;
			if (sBegdaNew === "" || sBegdaNew === null || sBegdaNew === undefined) {
				oBegdaNew = null;
			} else {
				oBegdaNew = dt.format(sBegdaNew) + "T00:00";
			}

			var sEnddaNew = oDataMain.EnddaNew;
			if (sEnddaNew === "" || sEnddaNew === null || sEnddaNew === undefined) {
				oEnddaNew = null;
			} else {
				oEnddaNew = dt.format(sEnddaNew) + "T00:00";
			}
			oEntityData.Pernr = oDataMain.Pernr;
			oEntityData.SupPernr = oDataMain.SupPernr;
			oEntityData.MovementId = oDataMain.MovementId;
			oEntityData.TOP_WI_ID = oDataMain.TOP_WI_ID;
			oEntityData.REJIND = "X";
			oEntityData.Initiator = oDataMain.Initiator;
			oEntityData.WorkflowStatus = "";
			oEntityData.WI_ID = that.WI_ID;
			oEntityData.EmpName = oDataMain.EmpName;
			oEntityData.EmpType = oDataMain.EmpType;
			oEntityData.TCOIND = oDataMain.TCOIND;
			oEntityData.CCIND = oDataMain.CCIND;
			oEntityData.Begda = oBegda;
			oEntityData.Endda = oEndda;
			oEntityData.Post = oDataMain.Post;
			oEntityData.PosTypeCurr = oDataMain.PosTypeCurr;
			oEntityData.JobTitleCurr = oDataMain.JobTitleCurr;
			oEntityData.BegdaCurr = oBegdaCurr;
			oEntityData.EnddaCurr = oEnddaCurr;
			oEntityData.DeptCurr = oDataMain.DeptCurr;
			oEntityData.CareaCurr = oDataMain.CareaCurr;
			oEntityData.CcCurr = oDataMain.CcCurr;
			oEntityData.ScheduCur = oDataMain.ScheduCur;
			oEntityData.PayScaleCur = oDataMain.PayScaleCur;
			oEntityData.LocCur = oDataMain.LocCur;
			oEntityData.AppNameCur = oDataMain.AppNameCur;
			oEntityData.AnnBaseCurr = oDataMain.AnnBaseCurr;
			oEntityData.PAYIND = oDataMain.PAYIND;
			oEntityData.PostNew = oDataMain.PostNew;
			oEntityData.PosTypeNew = oDataMain.PosTypeNew;
			oEntityData.JobTitleNew = oDataMain.JobTitleNew;
			oEntityData.BegdaNew = oBegdaNew;
			oEntityData.EnddaNew = oEnddaNew;
			oEntityData.DeptNew = oDataMain.DeptNew;
			oEntityData.CareaNew = oDataMain.CareaNew;
			oEntityData.CcNew = oDataMain.CcNew;
			oEntityData.ScheduNew = oDataMain.ScheduNew;
			oEntityData.PayScaleNew = oDataMain.PayScaleNew;
			oEntityData.AnnBaseNew = oDataMain.AnnBaseNew;
			oEntityData.LocNew = oDataMain.LocNew;
			oEntityData.AppNameNew = oDataMain.AppNameNew;
			oEntityData.Justification = oDataMain.Justification;
			oEntityData.Reason = oDataMain.Reason;
			oEntityData.Refer = oDataMain.Refer;
			oEntityData.Active = oDataMain.Active;

			oEntityData.HRSPComm = oDataMain.HRSPComm;
			oEntityData.TRTEComm = oDataMain.TRTEComm;
			oEntityData.BPMNComm = oDataMain.BPMNComm;
			oEntityData.HRBPComm = oDataMain.HRBPComm;
			oEntityData.LineComm = oDataMain.LineComm;
			oEntityData.RETComm = sComment;
			oEntityData.CreateDate = oDataMain.CreateDate;

			var oModel = this.getView().getModel("TripModel");
			//make uri
			//var that = this;
			var sUri = "/ety_DetailsSet";
			var oHeaders = {
				"X-Requested-With": "X",
				"Accept": "application/json"
			};

			oModel.create(

				sUri, oEntityData
				//{
				//	"d": oEntityData
				//}
				, {
					headers: oHeaders,
					success: function(oData, oResponse) {

						MessageBox.success(that.getView().getModel("i18n").getResourceBundle().getText("retSucc"), {
							actions: [MessageBox.Action.OK],
							emphasizedAction: MessageBox.Action.OK,
							onClose: function(sAction) {
								if (sAction === MessageBox.Action.OK) {
									window.close();
								}
							}
						});
					},
					error: function(oData, oResponse, oError) {
						sap.m.MessageBox.information("Error: " + oError);
					}
				});

			oModel.setRefreshAfterChange(false);

		},
		onApprove: function() {
			var posId = this.getView().byId("Position").getValue();
			var payscale = this.getView().byId("PayScale").getValue();
			var annBase = this.getView().byId("BaseSal").getValue();
			if (this.APP_TYP === "HR_BP") {
				if (posId === "" || posId === null || posId === undefined) {
					MessageBox.error(this.getView().getModel("i18n").getResourceBundle().getText("plsSelPos"));
					return;
				}

				if (payscale === "" || payscale === null || payscale === undefined) {
					MessageBox.error(this.getView().getModel("i18n").getResourceBundle().getText("plsSelPS"));
					return;
				}

				if (annBase === "" || annBase === null || annBase === undefined || annBase === "0.00") {
					MessageBox.error(this.getView().getModel("i18n").getResourceBundle().getText("plsEntAB"));
					return;
				}
			}
			if (!this.oConfirmDialog) {
				this.oConfirmDialog = new Dialog({
					type: DialogType.Message,
					title: this.getView().getModel("i18n").getResourceBundle().getText("Confirm"),
					content: [
						new TextArea("confirmNote", {
							width: "100%",
							placeholder: this.getView().getModel("i18n").getResourceBundle().getText("addNote")
						})
					],
					beginButton: new Button({
						type: ButtonType.Emphasized,
						text: this.getView().getModel("i18n").getResourceBundle().getText("Approve"),
						press: function() {
							var sText = Core.byId("confirmNote").getValue();
							if (sText === "" || sText === null || sText === undefined) {
								var noteMsg = this.getView().getModel("i18n").getResourceBundle().getText("plsAddNote");
								MessageToast.show(noteMsg);
							} else {
								this.fnApprovalAction("APPROVED", sText);
								//MessageToast.show("Note is: " + sText);
								this.oConfirmDialog.close();
							}

						}.bind(this)
					}),
					endButton: new Button({
						text: this.getView().getModel("i18n").getResourceBundle().getText("Cancel"),
						press: function() {
							this.oConfirmDialog.close();
						}.bind(this)
					})
				});
			}

			this.oConfirmDialog.open();
		},

		onReject: function() {
			if (!this.oRejectDialog) {
				this.oRejectDialog = new Dialog({
					type: DialogType.Message,
					title: this.getView().getModel("i18n").getResourceBundle().getText("Confirm"),
					content: [
						new Label({
							text: this.getView().getModel("i18n").getResourceBundle().getText("rejConf"),
							labelFor: "RejectionNote"
						}),
						new TextArea("RejectionNote", {
							width: "100%",
							placeholder: this.getView().getModel("i18n").getResourceBundle().getText("addRejNote"),
							liveChange: function(oEvent) {
								var sText = oEvent.getParameter("value");
								this.oRejectDialog.getBeginButton().setEnabled(sText.length > 0);
							}.bind(this)
						})
					],
					beginButton: new Button({
						type: ButtonType.Emphasized,
						text: this.getView().getModel("i18n").getResourceBundle().getText("Reject"),
						enabled: false,
						press: function() {
							var sText = Core.byId("RejectionNote").getValue();
							this.fnRejectAction("REJECTED", sText);
							MessageToast.show(this.getView().getModel("i18n").getResourceBundle().getText("RequestRejected") + " " + sText);
							this.oRejectDialog.close();
						}.bind(this)
					}),
					endButton: new Button({
						text: this.getView().getModel("i18n").getResourceBundle().getText("Cancel"),
						press: function() {
							this.oRejectDialog.close();
						}.bind(this)
					})
				});
			}

			this.oRejectDialog.open();
		},

		onUpdatePress: function() {
			if(this.posLoaded !== "true")
			{
				this.getView().byId("Position").setBusy(true);
			}
			this.getView().byId("Position").setEditable(true);
			
			this.getView().byId("Position").setValue("");
			this.getView().byId("PayScale").setEditable(true);
			this.getView().byId("BaseSal").setEditable(true);
			this.getView().byId("updBtn").setEnabled(false);

		},
		handleValueHelpPosition: function() {

			var oView = this.getView();
			if (!this._oESDialogP) {
				this._oESDialogP = sap.ui.xmlfragment("tPmffrag1", "tco.pmfApprove.view.Position", this);
				oView.addDependent(this._oESDialogP);
			}
			this._oESDialogP.open();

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
		handlePostSelFrag: function(oEvent) {
			// reset the filter
			var oBinding = oEvent.getSource().getBinding("items");
			oBinding.filter([]);

			var aContexts = oEvent.getParameter("selectedContexts");
			var oObject = aContexts[0].getObject();
			
			var oBegda = this.byId("begDate").getDateValue();
			var gmtHours = -oBegda.getTimezoneOffset()/60;
			var oBegdaGMT = new Date(oBegda.getTime() + 60 * 60 * gmtHours * 1000);

			this.getView().byId("Position").setValue(oObject.Position);

			this.getView().byId("posStat").setValue(oObject.PosType);
			this.getView().byId("JobTitle").setValue(oObject.JobTitle);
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

		},
		payScaleLoad: function(position, oBegda) {
			var aFilter = [];
			aFilter.push(new sap.ui.model.Filter('Position', 'EQ', position));
			aFilter.push(new sap.ui.model.Filter('Date', 'EQ', oBegda));
			this.getView().byId("PayScale").setValue(null);
			this.getView().byId("PayScale").getBinding("items").filter(aFilter);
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

		}

	});
});
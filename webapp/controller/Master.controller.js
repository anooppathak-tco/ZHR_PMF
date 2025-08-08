sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	'sap/ui/model/Sorter',
	'sap/m/MessageBox',

	'sap/m/MessageToast'
], function(JSONModel, Controller, Filter, FilterOperator, Sorter, MessageBox, MessageToast) {
	"use strict";

	return Controller.extend("tco.pmfApprove.controller.Master", {
		onInit: function() {
			
			this.oView = this.getView();
			this._bDescendingSort = false;
			this.oProductsTable = this.oView.byId("productsTable");
			this.oRouter = this.getOwnerComponent().getRouter();
			this.getView().byId("dynamicPageId").setShowFooter(true);
			var oHashObject = new sap.ui.core.routing.HashChanger();
			this.HashString = oHashObject.getHash();
			this.fetchData();

		},
		fetchData: function() {
			//create a json model	
			var oJsonModel = new sap.ui.model.json.JSONModel();
			var oModel = this.getOwnerComponent().getModel("TripModel");
			//make uri
			var that = this;
		/*	var oRaisedBy = new Filter("RaisedBy", FilterOperator.EQ, this.HashString);
			var oFilter = Array(new Filter({
				filters: [oRaisedBy]
			}));*/
			var sUri = "/ety_DetailsSet?$expand=ety_workflowSet";
			oModel.read(sUri, {
				urlParameters: {
					"$expand": "ety_workflowSet"
				},
			//	filters: oFilter,
				success: function(oData, oResponse) {
					oJsonModel.setData(oData);
					that.oProductsTable.setModel(oJsonModel, "tripDetails");
				},
				error: function(oError, oResponse) {

				}
			});

		},
		onSearch: function(oEvent) {
			var oTableSearchState = [],
				sQuery = oEvent.getParameter("query");

			if (sQuery && sQuery.length > 0) {
				oTableSearchState = [new Filter("Name", FilterOperator.Contains, sQuery)];
			}

			this.oProductsTable.getBinding("items").filter(oTableSearchState, "Application");
		},

		onAdd: function() {
			//	MessageBox.information("This functionality is not ready yet.", {title: "Aw, Snap!"});
			var oNextUIState;
			this.getOwnerComponent().getHelper().then(function(oHelper) {
				oNextUIState = oHelper.getNextUIState(2);
				this.oRouter.navTo("createRequest", {
					layout: oNextUIState.layout
				});
			}.bind(this));

		},

		onSort: function() {
			this._bDescendingSort = !this._bDescendingSort;
			var oBinding = this.oProductsTable.getBinding("items"),
				oSorter = new Sorter("Name", this._bDescendingSort);

			oBinding.sort(oSorter);
		},

		onListItemPress: function(oEvent) {
			
			//	var productPath = oEvent.getSource().getBindingContext("results").getObject(),
			var reqObject = oEvent.getSource().getBindingContext("tripDetails").getObject();

			var oJsonModel = new sap.ui.model.json.JSONModel();
				var d;

			//		Date conversions


				d = reqObject.Begda.toLocaleDateString().split("/");
				reqObject.Begda1 =  d[1]+"/"+d[0] + "/"+d[2];
				d = reqObject.Endda.toLocaleDateString().split("/");
				reqObject.Endda1 = d[1]+"/"+d[0] + "/"+d[2];
			
			if (this.HashString.includes("approve")) {
				reqObject.operation = true;
				reqObject.update = false;
			} else {
				reqObject.operation = false;
				reqObject.update = true;
			}
reqObject.operation = true;
				reqObject.update = false;
			oJsonModel.setData({
				"Request": reqObject
			});
			this.getOwnerComponent().setModel(oJsonModel, "DetailModel");

			var oNextUIState;
			this.getOwnerComponent().getHelper().then(function(oHelper) {
				oNextUIState = oHelper.getNextUIState(1);
				this.oRouter.navTo("detail", {
					layout: oNextUIState.layout,
					request: ""
				});
			}.bind(this));
		},

		onUploadPress: function() {
			if (!this._oDialog) {
				this._oDialog = sap.ui.xmlfragment("upFrag", "tco.pmfApprove.view.Upload", this);
				this.getView().addDependent(this._oDialog);
			}

			this._oDialog.open();
		},

		closeUpDialog: function() {
			this._oDialog.close();
		},
		handleValueChange: function(oEvent) {
			this.upFile = (oEvent.getParameter("files") && oEvent.getParameter("files")[0]);
			this.uploaderObject = oEvent.getSource();
		},
		handleExcelUpload: function(e) {
			MessageToast.show("Upload Complete");
			this._import(e.getParameter("files") && e.getParameter("files")[0]);

		},
		handleTypeMissmatch: function() {
			MessageToast.show("Incorrect File Type");
		},
		handleUploadPress: function() {
			this._import(this.upFile);
			if (this.uploaderObject) {
				this.uploaderObject.setValue("");
			}
		},
		_import: function(file) {
			var xlUtil = XLSX;
			var that = this;
			if (file && window.FileReader) {
				var reader = new FileReader();
				var result = {},
					data;
				reader.onload = function(e) {
					data = e.target.result;
					var wb = xlUtil.read(data, {
						type: "array"
					});
					wb.SheetNames.forEach(function(sheetName) {
						var roa = xlUtil.utils.sheet_to_row_object_array(wb.Sheets[sheetName]);
						if (roa.length > 0) {
							result[sheetName] = roa;
						}
					});

					that._onLoadDataFile(result);
					that._oDialog.close();
					return result;
				};
				reader.readAsArrayBuffer(file);
			}
		},
		_onLoadDataFile: function(oData) {

			//Bind the oData to the Table for reading
			var oCurrData = this.getView().byId("productsTable").getModel("products").getObject("/ApprovalCollection");
			var currPernr;
			for (var i = 0; i < oData.ApprovalCollection.length; i++) {

				var oNewElement = oData.ApprovalCollection[i];
				oNewElement.TripPoints = [];
				for (var j = 0; j < oData.TripPoints.length; j++) {
					if (oNewElement.Pernr === oData.TripPoints[j].Pernr) {
						oNewElement.TripPoints.push(oData.TripPoints[j]);
					}
				}
				for (var k = 0; k < oData.TimeSpent.length; k++) {
					if (oNewElement.Pernr === oData.TimeSpent[k].Pernr) {
						oNewElement.TimeSpent.push(oData.TimeSpent[k]);
					}
				}
				oCurrData.push(oNewElement);
			}

			var oModel = this.getView().byId("productsTable").getModel("products");
			oModel.updateBindings();
		},
		onDownloadTemplate: function() {
			var filePath = "/webapp/xlReadUtil/TCOTemplate.xlsx";
			window.open(filePath);
		}
	});
});
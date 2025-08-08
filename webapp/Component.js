sap.ui.define([
	"sap/ui/core/UIComponent",
	"sap/ui/model/json/JSONModel",
	"sap/f/FlexibleColumnLayoutSemanticHelper",
	"sap/f/library"
], function(UIComponent, JSONModel, FlexibleColumnLayoutSemanticHelper, fioriLibrary) {
	"use strict";
	return UIComponent.extend("tco.pmfApprove.Component", {
		metadata: {
			manifest: "json",
			config: {
				"serviceConfig": {
					"name": "ZGW_HR_PMF_SRV",
					"serviceUrl": "/sap/opu/odata/sap/ZGW_HR_PMF_SRV/"
				}
			}
		},
		init: function() {
			var oModel, oProductsModel, oRouter;
			UIComponent.prototype.init.apply(this, arguments);
			oModel = new JSONModel();
			this.setModel(oModel);
			// set products demo model on this sample
			oProductsModel = new JSONModel();
			oProductsModel.loadData("mockdata/products.json", false);
			oProductsModel.setSizeLimit(1000);
			this.setModel(oProductsModel, "products");
			var oCountryModel = this.getModel("Country");
			oCountryModel.setSizeLimit(1000);
			oRouter = this.getRouter();
			this.oRouter=oRouter;
			oRouter.attachBeforeRouteMatched(this._onBeforeRouteMatched, this);
			oRouter.initialize();
		},
		getHelper: function() {
			return this._getFcl().then(function(oFCL) {
				var oSettings = {
					defaultTwoColumnLayoutType: fioriLibrary.LayoutType.TwoColumnsMidExpanded,
					defaultThreeColumnLayoutType: fioriLibrary.LayoutType.ThreeColumnsMidExpanded,
					initialColumnsCount: 2,
					maxColumnsCount: 2
				};
				return FlexibleColumnLayoutSemanticHelper.getInstanceFor(oFCL, oSettings);
			});
		},
		_onBeforeRouteMatched: function(oEvent) {
			var oModel = this.getModel(),
				sLayout = oEvent.getParameters().arguments.layout,
				oNextUIState;
			var iUIState = 0;
            var sParam;
            if (this.getComponentData() && this.getComponentData().startupParameters && this.getComponentData().startupParameters.CREATEREQ) {
                sParam = this.getComponentData().startupParameters.CREATEREQ[0];
            }
            if (sParam) {
                var that = this;
                if (!sLayout) {
                    this.getHelper().then(function (oHelper) {
                        oNextUIState = oHelper.getNextUIState(2);
                        oModel.setProperty("/layout", oNextUIState.layout);
                        that.oRouter.navTo("createRequest", {
                            layout: oNextUIState.layout
                        });
                    });
                    return;
                }
            } else {
                // If there is no layout parameter, query for the default level 0 layout (normally OneColumn)
                if (!sLayout) {
                	var that=this;
                    this.getHelper().then(function (oHelper) {
                        oNextUIState = oHelper.getNextUIState(0);
                        oModel.setProperty("/layout", oNextUIState.layout);
                         that.oRouter.navTo("detail", {
                            layout: oNextUIState.layout
                        });
                    });
                    return;
                }
            }
            oModel.setProperty("/layout", sLayout);
		},
		_getFcl: function() {
			return new Promise(function(resolve, reject) {
				var oFCL = this.getRootControl().byId("flexibleColumnLayout");
				if (!oFCL) {
					this.getRootControl().attachAfterInit(function(oEvent) {
						resolve(oEvent.getSource().byId("flexibleColumnLayout"));
					}, this);
					return;
				}
				resolve(oFCL);
			}.bind(this));
		}
	});
});
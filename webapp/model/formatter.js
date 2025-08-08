sap.ui.define([], function () {
	"use strict";
	return {
		formatDate: function (sValue) {
				var formattedDate = "";
				if (sValue && sValue !== "") {
					//date is coming from backend
					var year = sValue.substring(0, 4);
					var month = sValue.substring(4, 6);
					var date = sValue.substring(6, 8);
					formattedDate = month + "-" + date + "-" + year;
				}
				return formattedDate;
			},
			formatDate1: function (sValue) {
				var formattedDate1 = "";
				if (sValue && sValue !== "") {
	
					formattedDate1 = sValue.substring(0, 15);
				}
				return formattedDate1;
			},
		dayText: function (iDay) {
			switch (iDay){
					case 0: 	return  "Sunday" ;
					break;
					case 1: 	return  "Monday";
					break;
					case 2: 	return  "Tuesday";
					break;
					case 3: 	return  "Wednesday";
					break;
					case 4: 	return  "Thursday";
					break;
					case 5: 	return  "Friday";
					break;
					case 6: 	return  "Saturday";
					break;
			}
		}

			
		
	};
});

/*			switch (iDay){
					case 0: 	return resourceBundle.getText("Sunday");
					break;
					case 1: 	return resourceBundle.getText("Monday");
					break;
					case 2: 	return resourceBundle.getText("Tuesday");
					break;
					case 3: 	return resourceBundle.getText("Wednesday");
					break;
					case 4: 	return resourceBundle.getText("Thursday");
					break;
					case 5: 	return resourceBundle.getText("Friday");
					break;
					case 6: 	return resourceBundle.getText("Saturday");
					break;
				} -->*/
 getAllPlans(offset:number=0, limit:number=12,sArea : string[] = [],sTier : string[] = [],Component : string[] = [],sortBy : string ='',search : string ='', statusnm : string[] = [], fiscalyear : string[] = [], pPortfolio : string[] = [], isStandardApplication : string[] = [], MyProductPlans? : boolean, MyPlans: boolean = false, Draft: boolean = false){
    const body: any = {
      offset,
      limit,
      sArea,
      sTier,
      Component,
      sortBy,
      search,
      enterpriseId: this.LoggedInUserEid,
      statusnm,
      fiscalyear,
      pPortfolio,
      isStandardApplication,
    };

    if (MyProductPlans === true) {
      body.MyProductPlans = true;
    }
    if (MyPlans === true) {
      body.MyPlans = true;
    }

    if (Draft === true) {
      body.Draft = true;
    }

    return this.HTTP.post<any[]>(planproductBaseUrl + '/api/GetAllPlanDetails',body)
  }
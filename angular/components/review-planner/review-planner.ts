import { Component, ElementRef, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { CommonModule, Location } from '@angular/common';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';
import { CraftYourIdeasService } from 'src/app/core/services/craftyourideas.service';
import { environment } from 'src/environments/environment';
import { default as config } from 'src/config/config.json';
import { FormsModule, ValueChangeEvent } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IntegrationserviceService } from 'src/app/core/services/integrationservice.service';
import { dropdownComponent } from '../../../assets/scripts/animations_scripts/dropdown';
import { opportunityCard } from '../../../assets/scripts/animations_scripts/opportunity-card';
import { AutomationPlannerService } from 'src/app/core/services/automation-planner.service';
import { PlanserviceService } from 'src/app/core/services/planservice.service';
import { HeaderComponent } from 'src/app/components/header/header.component';
import { Injectable } from '@angular/core';
@Component({
  selector: 'plan-under-review',
  standalone: true,
  imports: [RouterLink, CommonModule, RouterModule, FormsModule, NgxSpinnerModule],
  templateUrl: './plan-under-review.component.html',
  styleUrl: './plan-under-review.component.css'
})

export class PlanUnderReviewComponent implements OnInit {
  @ViewChild('prodSearchBox') prodSearchBox!: ElementRef;
  @ViewChild('techSearchBox') techSearchBox!: ElementRef;
  readonly defaultOnLoadOffset = 0;
  readonly defaultOnLoadLimit = 12;
  limit: number = 12;
  offset: number = 0;
  hoveredIndex: number | null = null;
  IdeaNewSubmitted: boolean = false;
  technology: any[] = []
  createdBy: any[] = [];
  LoggedInUserEid: string | null = ''
  isListView = false;  // By default, show grid view
  isGridView = true;   // By default, grid view is active
  isPendingListView = false;
  isPendingGridView = true;
  ideasList: any[] = [];
  underReviewIdeas: any[] = [];  // Populate with your under-review ideas
  reviewedIdeas: any[] = [];  // Populate with your reviewed ideas
  underReviewIdeasList: Array<any> = [];
  OverDueData: any[] = [];  // Populate with your under-review ideas

  plansList: any[] = [];
  allPlansFetched: boolean = true;
  planFetchStatus: string = 'Load More...';

  isUnderReviewTabActive: boolean = false;
  navActive: boolean = true;
  approvedOrNotApprovedIdeas: any[] = [];
  CreatedBy: any = "";
  newIdea: any[] = [];


  IsOverDued: boolean = false;
  
  //constructor(private router: Router) { }
  
  constructor(private planService : PlanserviceService,private automationplannerservice:AutomationPlannerService,private integrationService: IntegrationserviceService, public craftyourideasService: CraftYourIdeasService, private spinner: NgxSpinnerService, private router: Router,public HeaderComponentFun: HeaderComponent, private route: ActivatedRoute) { }
  ngOnInit(): void {
    this.LoggedInUserEid = localStorage.getItem('LoggedInUserEid')
    this.StoreEnterpriseID();
    this.GetPlanDetails();
     this.route.queryParams.subscribe(params => {
      if (params['tab'] === 'reviewed') {
        this.isUnderReviewTabActive = true;
      } else if (params['tab'] === 'under-review') {
        this.isUnderReviewTabActive = false;
      } else {
        this.isUnderReviewTabActive = false;
      }
      
       this.GetPlanDetails();
    });
    this.checkNewIdeaSubmmited();
    const isPendingListView = localStorage.getItem('isPendingListView');
    const isPendingGridView = localStorage.getItem('isPendingGridView');

   if (isPendingListView === null && isPendingGridView === null) {
    this.isPendingGridView = true;
    this.isPendingListView = false;
    localStorage.setItem('isPendingGridView', 'true');
    localStorage.setItem('isPendingListView', 'false');
  } else {
    this.isPendingListView = isPendingListView === 'true';
    this.isPendingGridView = isPendingGridView === 'true';
  }
  }

  StoreEnterpriseID(): void {
    const enterpriseId = this.LoggedInUserEid?.split('@')[0] || '' ;
    const pageName = 'plan-under-review';  // add page name according to the page

   if (enterpriseId) {
     this.integrationService.StoreEnterpriseID({ enterpriseId, pageName }).subscribe();
   } else {
     console.error('Enterprise ID is missing or undefined.');
   }
   }

  checkNewIdeaSubmmited() {
    // check New Idea
      console.log(this.LoggedInUserEid);//'christian.kannemann'
      this.spinner.show();
      // Get Product Master Details
    this.automationplannerservice.GetIdeaProductTaggedByEnterPriseId(this.LoggedInUserEid).subscribe((res:any) => {
      let prdDetails = (res as any)?.Data || [];
      console.log("App",prdDetails);
      let PrdId = prdDetails.map((prdId: { ProductId: any; })=>prdId.ProductId);
      console.log(PrdId); // Get Product Id acc. to Ent.Id

      // Check New Any Idea Submitted
      this.automationplannerservice.GetIdeaTaggedByProductId(PrdId).subscribe((res:any) => {
        let ideaDetails = (res as any)?.Data || [];
       this.newIdea = ideaDetails.filter((data: { StatusName: string; })=>{
          return data.StatusName == 'Submitted'
        })
        if (this.newIdea.length > 0) {
          this.spinner.hide();
          this.IdeaNewSubmitted = true;
        }
      });

      this.spinner.hide();
    }, (error:any) => {
      console.error('Error fetching Product data', error);
    })
  }
  setList() {
    this.isPendingListView = true;
    this.isPendingGridView = false;
    localStorage.setItem('isPendingGridView', 'false')
    localStorage.setItem('isPendingListView', 'true')
  }

  setGrid() {
    this.isPendingGridView = true;
    this.isPendingListView = false;
    localStorage.setItem('isPendingListView', 'false')
    localStorage.setItem('isPendingGridView', 'true')
  }
  activateThreedot() {
    dropdownComponent();
    opportunityCard()
  }

  resetTabData() {
    if (this.isUnderReviewTabActive) {
      this.ideasList = this.underReviewIdeasList;
    }
  }
  navigateToPlanDetail(plan: any) {
    if (this.navActive) {
      sessionStorage.setItem("PlanID",plan.PlansID);
      this.router.navigate(['/plan-detail-view']);

    }
  }

  switchTabs(isUnderReviewTab: boolean) {
    this.isUnderReviewTabActive = isUnderReviewTab;
    if (isUnderReviewTab) {
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { tab: 'reviewed' },
        queryParamsHandling: 'merge'
      });
    } else {
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { tab: 'under-review' },
        queryParamsHandling: 'merge'
      });
    }
this.GetPlanDetails();
  }

  createGetPlanReqBody(isLoadMore : boolean){
    let offset, limit;
    if (isLoadMore) {
      this.offset += this.limit;
      this.limit = 3;
    } else {
      this.offset = offset = this.defaultOnLoadOffset;
      this.limit = limit = this.defaultOnLoadLimit;
    }
    return {
         offset: isLoadMore ? this.offset : offset,
    limit: isLoadMore ? this.limit : limit,
    sArea: [],
    sTier: [],
    Component: [],
    sortBy: '',
    search: '',
    enterpriseId: this.LoggedInUserEid,
    statusnm: [],
    fiscalyear: [],
    pPortfolio: [],
    isStandardApplication: [],
    MyProductPlans: undefined,
    MyPlans: false,
    Draft: false
    }
  }

  GetPlanDetails(isLoadMore: boolean = false) {
    this.spinner.show();
    let reqBody = this.createGetPlanReqBody(isLoadMore);
    console.log('REQBODY', reqBody)
  
    this.automationplannerservice.getAllPlans(
    reqBody.offset,
    reqBody.limit,
    ).subscribe(
      (res: any) => {
        if (res && res.Data && res.Data.AllPlandetails) {
          if (!isLoadMore) {
            this.plansList = res.Data.AllPlandetails;
          } else {
            this.plansList = [...this.plansList, ...res.Data.AllPlandetails];
          }
          this.allPlansFetched = this.plansList.length === res.Data.Totalcount;
// logic for 21days overlap cards
          // const cleanedDates = this.underReviewIdeas.map((item: any) => {
          //   const cleanedDate = item.UpdatedDate.replace(/^['"]+|['"]+$/g, '').replace(' ', 'T');
          //   return new Date(cleanedDate);
          // });
          // const currentDate = new Date();
          // currentDate.setHours(0, 0, 0, 0);
          // const twentyOneDaysInMs = 21 * 24 * 60 * 60 * 1000; 
          // const olderThan21Days = this.underReviewIdeas.filter((item: any, index: number) => {
          //   const cleanedDate = cleanedDates[index];
          //   const timeDifference = currentDate.getTime() - cleanedDate.getTime();
          //   return timeDifference > twentyOneDaysInMs;
          // });
          // this.OverDueData = olderThan21Days;
          // console.log('Older than 21 Days Data:',  this.OverDueData);
          // console.log('Older than 21 Days Ideas:', olderThan21Days);
          // console.log('Older than 21 Days Ideas Length:', olderThan21Days.length);
          // if(this.OverDueData.length > 0){
          //   //this.newIdea = [...this.OverDueData];
          //   this.IsOverDued = true;

          //   //this.UpdateIdeaStatus();
          // }
  
        } else {
          console.error('Data is empty or null:', res);
        }
  
        this.spinner.hide();
      },
      (error) => {
        console.error('Error fetching data:', error);
        this.spinner.hide();
      }
    );
  }
  
  

  async UPdateIdeas() {
    await this.UpdateIdeaStatus();
    this.IdeaNewSubmitted = false;
  }

  closeIdeaPopup(){
    this.IdeaNewSubmitted = false;
  }

  loadMore(){
this.GetPlanDetails(true);
  }

  UpdateIdeaStatus(){
    var DataToBePushed : any = [];
    this.spinner.show();
    this.newIdea.forEach(idea => {
      const payload = {
           "ID": idea.IdeaId,
           "ProductId": idea.ProductId,
           "StatusId": idea.StatusId,
           "CreatedBy": this.LoggedInUserEid,
      };
 
      console.log("Save idea Response: ", payload);
      DataToBePushed.push(payload);
    
    
    });
  console.log("DataPush: ", DataToBePushed);
    this.planService.UpdateIdeaStatus(DataToBePushed).subscribe(response => {
      console.log("Save Response: ", response);
      if(response.StatusCode == 200){
this.GetPlanDetails();
      }
      this.spinner.hide();
    });
 }
 


}


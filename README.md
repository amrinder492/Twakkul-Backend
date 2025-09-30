
## User Routes
    ## Non-protected 
        Post /api/v1/users/register
        desc = for account creation

        Post /api/v1/users/login

        Post /api/v1/users/refreh-token         // pending

        Post /api/v1/users/fp-check-email    

        Post /api/v1/users/fp-check-otp    

        Post /api/v1/users/fp-check-pw    





    ## Protected
        Post /api/v1/users/update-password       // pending

        get /api/v1/users/current-user

        Post /api/v1/users/logout

        Post /api/v1/users/update-user-detail

        Post /api/v1/users/update-user-files

        get /api/v1/users/download-data-json

        get /api/v1/users/delete   // pending

        get /api/v1/users/fav-property/:propertyId
    
        Post /api/v1/users/


## Referral Routes
    ## Non-protected 


    ## Protected

        get /api/v1/users/get-all-referrals

        get /api/v1/users/get-top-referrals

        get /api/v1/users/get-top-credits

        Post /api/v1/users/create-refrral-link
        
        get /api/v1/users/get-referral-stats
        
        get /api/v1/users/get-referral-stats-earnings
        
        get /api/v1/users/get-referral-stats
        
        get /api/v1/users/get-referral-stats-activity

        

## Property Routes
    ## Non-protected 

        Get - /api/v1/property/getAll?page=1&limit=10&type=Apartment&ownershipStatus=Freehold&emirate=Dubai
        
        Get - /api/v1/property/getAll
        
        Get - /api/v1/property/:propertyId

        Get - /api/v1/property/:userId



    ## Protected

        Post - /api/v1/property/create     // pending userId

        Post - /api/v1/property/update/:id


        Get - /api/v1/property/


## Inventory Routes
    ## Non-protected 


    ## Protected

        Post - /api/v1/inventory/create

        Post - /api/v1/inventory/update/:id

        Get - /api/v1/inventory/:id
        
        Get - /api/v1/inventory/getAll/:propertyId

## Events Routes
    ## Non-protected 
        Post /api/v1/events/create

    ## Protected

        Get /api/v1/events/get-by-userid/:userId

        Get /api/v1/events/get-by-propertyid/:targetPropertyId

        Get - /api/v1/events/
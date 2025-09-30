import { Request, Response } from "express";
import MapLocation from "../models/mapLocation.js";
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import uploadOnCloud from "../utils/cloudSdk.js";
import maybeUpload from "../utils/maybeUpload.js";
import asyncHandler from "../utils/asyncHandler.js";
import Property from "../models/propertyModel.js";
import { UpdateFieldsType } from '../types.js'



// create Property
const registerProperty = asyncHandler(async (req: Request, res: Response) => {   // maybe not pending userId
  console.log("req.body---------", req.body)
  // console.log("Uploaded files:", req.files);
  const userId = String(req?.user?._id)
  const { legal, development, features, gallery, location } = req.body

  const legalParsed = JSON.parse(legal);
  const featuresParsed = JSON.parse(features);
  console.log("legalParsed---------", legalParsed)
  // console.log("legalParsed---------",legalParsed?.data)

  const { currentStatus, occupancyStatus, ownershipStatus, propertyType, reratile, buildingPermittile, constructionEndDate
    , constructionStartDate, handoverDate
  } = legalParsed
  const { description, name, totalFloors } = JSON.parse(development)
  const { ShoppingAndFood, general, other, recreational, sports, work } = featuresParsed.amenities
  const { buildingName, community, emirate, makaniNumber, plotNumber, streetName, lat, lng } = JSON.parse(location)
  //  const { buildingName, community, emirate, makaniNumber, plotNumber, streetName } = gallery

  // const existingUser = await User.findById(userId)
  //  if (!existingUser) return res.status(400).json(new ApiError(400, "User not found"))

  // File paths
  const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
  const reraApprovalPath = files?.reraApproval?.[0]?.path || null;
  const buildingPermitPath = files?.buildingPermit?.[0]?.path || null;
  const mainImage1Path = files?.mainImage1?.[0]?.path || null;
  const mainImage2Path = files?.mainImage2?.[0]?.path || null;
  const overviewPath = files?.overview?.[0]?.path || null;
  const exteriorPath = files?.exterior?.[0]?.path || null;
  const exterior2Path = files?.exterior?.[1]?.path || null;
  const lobbyPath = files?.lobby?.[0]?.path || null;
  const lobby2Path = files?.lobby?.[1]?.path || null;
  const amenitiesPath = files?.amenities?.[0]?.path || null;
  const amenities2Path = files?.amenities?.[1]?.path || null;
  const outdoorPath = files?.outdoor?.[0]?.path || null;
  const outdoor2Path = files?.outdoor?.[1]?.path || null;
  const recreationPath = files?.recreation?.[0]?.path || null;
  const recreation2Path = files?.recreation?.[1]?.path || null;
  const unitInteriorPath = files?.unitInterior?.[0]?.path || null;
  const unitInterior2Path = files?.unitInterior?.[1]?.path || null;

  console.log('path-----', reraApprovalPath, buildingPermitPath, mainImage1Path, mainImage2Path)

  const reraApproval = await uploadOnCloud(reraApprovalPath as string);
  const buildingPermit = await uploadOnCloud(buildingPermitPath as string);
  const mainImage1 = await uploadOnCloud(mainImage1Path as string);
  const mainImage2 = await uploadOnCloud(mainImage2Path as string);
  const overview = await uploadOnCloud(overviewPath as string);
  const exterior = await uploadOnCloud(exteriorPath as string);
  const exterior2 = await uploadOnCloud(exterior2Path as string);
  const lobby = await uploadOnCloud(lobbyPath as string);
  const lobby2 = await uploadOnCloud(lobby2Path as string);
  const amenities = await uploadOnCloud(amenitiesPath as string);
  const amenities2 = await uploadOnCloud(amenities2Path as string);
  const outdoor = await uploadOnCloud(outdoorPath as string);
  const outdoor2 = await uploadOnCloud(outdoor2Path as string);
  const recreation = await uploadOnCloud(recreationPath as string);
  const recreation2 = await uploadOnCloud(recreation2Path as string);
  const unitInterior = await uploadOnCloud(unitInteriorPath as string);
  const unitInterior2 = await uploadOnCloud(unitInterior2Path as string);

  // userId: 'f354h63g5f43h54gfjh54fg5j43fg',
  console.log(' req?.user?._id',  String(req?.user?._id))
  const propertylisting = await Property.create({
    userId,
    legal: {
      currentStatus,
      occupancyStatus,
      ownershipStatus,
      propertyType,
      constructionStartDate,
      constructionEndDate,
      handoverDate,
      reraApproval: {
        title: reratile,
        file: reraApproval
      },
      buildingPermit: {
        title: buildingPermittile,
        file: buildingPermit
      },

    },
    property: {
      name,
      description,
      totalFloors
    },
    amenities: {
      general,
      recreational,
      sports,
      ShoppingAndFood,
      work,
      other
    },
    location: {      // location map pending
      buildingName,
      community,
      emirate,
      makaniNumber,
      plotNumber,
      streetName
    },
    gallery: {
      mainImage1: mainImage1,
      mainImage2: mainImage2,
      overview: overview,
      amenities: [amenities, amenities2],
      exterior: [exterior, exterior2],
      lobby: [lobby, lobby2],
      outdoor: [outdoor, outdoor2],
      recreation: [recreation, recreation2],
      unitInterior: [unitInterior, unitInterior2]
    }
  });

  if (!propertylisting) {
    return res.status(400).json(new ApiError(400, "property not created"));
  };

  const propertyLocation = await MapLocation.create({
    userId,
    propertyId: propertylisting._id,
    image: mainImage1,
    title: name,
    description: description,
    latitute: lat,
    longitute: lng
  });
  const existProperty = await Property.findById(propertylisting._id);
  existProperty.location.mapLocation = propertyLocation._id;
  await existProperty.save();

  return res.status(200).json(new ApiResponse(200, { propertyId: propertylisting._id }, 'property Sucesfuly created'))
});

// upadte Property bt ID
const updateProperty = asyncHandler(async (req: Request, res: Response) => {
  console.log("req.body---------", req.body)
  console.log("req.files---------", req.files)
  const { id } = req.params;
  const { userId, legal, development, features, gallery, location } = req.body
  const legalParsed = JSON.parse(legal);
  const featuresParsed = JSON.parse(features);
  console.log("legalParsed---------", legalParsed)

  const { currentStatus, occupancyStatus, ownershipStatus, propertyType, reratile, buildingPermittile } = legalParsed
  const { description, name, totalFloors } = JSON.parse(development)
  const { ShoppingAndFood, general, other, recreational, sports, work } = featuresParsed.amenities
  const { buildingName, community, emirate, makaniNumber, plotNumber, streetName, lat, lng } = JSON.parse(location)
  //  const { buildingName, community, emirate, makaniNumber, plotNumber, streetName } = gallery

  // const existingUser = await User.findById(userId)
  //  if (existingUser) return res.status(400).json(new ApiError(400, "User not found"))

  const existingProperty = await Property.findById(id);
  if (!existingProperty) {
    return res.status(404).json(new ApiError(404, "Property not found"));
  }

  // File paths
  const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
  const reraApprovalPath = files?.reraApproval?.[0]?.path || null;
  const buildingPermitPath = files?.buildingPermit?.[0]?.path || null;
  const mainImage1Path = files?.mainImage1?.[0]?.path || null;
  const mainImage2Path = files?.mainImage2?.[0]?.path || null;
  const overviewPath = files?.overview?.[0]?.path || null;
  const exteriorPath = files?.exterior?.[0]?.path || null;
  const exterior2Path = files?.exterior2?.[0]?.path || null;
  const lobbyPath = files?.lobby?.[0]?.path || null;
  const lobby2Path = files?.lobby2?.[0]?.path || null;
  const amenitiesPath = files?.amenities?.[0]?.path || null;
  const amenities2Path = files?.amenities2?.[0]?.path || null;
  const outdoorPath = files?.outdoor?.[0]?.path || null;
  const outdoor2Path = files?.outdoor2?.[0]?.path || null;
  const recreationPath = files?.recreation?.[0]?.path || null;
  const recreation2Path = files?.recreation2?.[0]?.path || null;
  const unitInteriorPath = files?.unitInterior?.[0]?.path || null;
  const unitInterior2Path = files?.unitInterior2?.[0]?.path || null;

  console.log('888888888888888-- existingProperty', existingProperty)

  const propertylisting = await Property.findByIdAndUpdate(id,
    {
      $set: {
        legal: {
          currentStatus,
          occupancyStatus,
          ownershipStatus,
          propertyType,
          reraApproval: {
            title: reratile,
            // file: reraApproval
            file: await maybeUpload(reraApprovalPath as string, existingProperty.legal?.reraApproval?.file)
          },
          buildingPermit: {
            title: buildingPermittile,
            file: await maybeUpload(buildingPermitPath as string, existingProperty.legal?.buildingPermit?.file)
          },

        },
        property: {
          name,
          description,
          totalFloors
        },
        amenities: {
          general,
          recreational,
          sports,
          ShoppingAndFood,
          work,
          other
        },
        location: {      // location map pending
          buildingName,
          community,
          emirate,
          makaniNumber,
          plotNumber,
          streetName
        },
        gallery: {
          mainImage1: await maybeUpload(mainImage1Path as string, existingProperty.gallery?.mainImage1),
          mainImage2: await maybeUpload(mainImage2Path as string, existingProperty.gallery?.mainImage2),
          overview: await maybeUpload(overviewPath as string, existingProperty.gallery?.overview),
          amenities: [
            await maybeUpload(amenitiesPath as string, existingProperty.gallery?.amenities[0]),
            await maybeUpload(amenities2Path as string, existingProperty.gallery?.amenities[1]),
          ],
          exterior: [
            await maybeUpload(exteriorPath as string, existingProperty.gallery?.exterior[0]),
            await maybeUpload(exterior2Path as string, existingProperty.gallery?.exterior[1]),
          ],
          lobby: [
            await maybeUpload(lobbyPath as string, existingProperty.gallery?.lobby[0]),
            await maybeUpload(lobby2Path as string, existingProperty.gallery?.lobby[1]),
          ],
          outdoor: [
            await maybeUpload(outdoorPath as string, existingProperty.gallery?.outdoor[0]),
            await maybeUpload(outdoor2Path as string, existingProperty.gallery?.outdoor[1]),
          ],
          recreation: [
            await maybeUpload(recreationPath as string, existingProperty.gallery?.recreation[0]),
            await maybeUpload(recreation2Path as string, existingProperty.gallery?.recreation[1]),
          ],
          unitInterior: [
            await maybeUpload(unitInteriorPath as string, existingProperty.gallery?.unitInterior[0]),
            await maybeUpload(unitInterior2Path as string, existingProperty.gallery?.unitInterior[1]),
          ]
        }
      }
    },
    {
      new: true,
    });

  console.log('propertylisting=========', propertylisting)

  if (!propertylisting) {
    return res.status(400).json(new ApiError(400, "property not updated"));
  };

  const propertyLoc = await MapLocation.findById(id);
  if (!propertyLoc) {
    return res.status(404).json(new ApiError(404, "Property location not found"));
  };
  propertyLoc.lat = lat;
  propertyLoc.lng = lng;
  await propertyLoc.save();;

  return res.status(200).json(new ApiResponse(200, 'property Sucesfuly updated'));
});

// get all Properties
const getAllProperty = asyncHandler(async (req: Request, res: Response) => {

  // URL look like
  //  /api/v1/property?page=1&limit=10&type=Apartment&ownershipStatus=Freehold&emirate=Dubai


  const { page, limit, type, ownershipStatus, occupancyStatus, currentStatus, emirate, community } = req.query

  const queryPage = parseInt(page as string) || 1;     // Default: page 1
  const queryLimit = parseInt(limit as string) || 10;  // Default: 10 items/page
  const skip = (queryPage - 1) * queryLimit;

  // searching
  const query: UpdateFieldsType = {};
  if (type || ownershipStatus || occupancyStatus || currentStatus) {
    query.legal = {};
    if (type) query.legal.propertyType = type as string;
    if (ownershipStatus) query.legal.ownershipStatus = ownershipStatus as string;
    if (occupancyStatus) query.legal.occupancyStatus = occupancyStatus as string;
    if (currentStatus) query.legal.currentStatus = currentStatus as string;
  };

  if (emirate || community) {
    query.location = {};
    if (emirate) query.location.emirate = emirate as string;
    if (community) query.location.community = community as string;
  };

  const total = await Property.countDocuments();

  const properties = await Property.find(query)
    .populate('inventory')
    .populate('location.mapLocation')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(queryLimit)

  if (!properties) return res.status(400).json(new ApiError(400, "No property found"))

  const data = {
    totalItems: total,
    totalPages: Math.ceil(total / queryLimit),
    currentPage: queryPage,
    pageSize: queryLimit,
    properties
  };

  console.log("get all properties")
  return res.status(200).json(new ApiResponse(200, data, "All properties"))
});

// get Property by ID
const findByIdProperty = asyncHandler(async (req: Request, res: Response) => {
  // console.log("req.body---------", req.body)
  const { propertyId } = req.params;
  const property = await Property.findById(propertyId)
    .populate('inventory location.mapLocation')
  if (!property) return res.status(400).json(new ApiError(400, "No property found"))
  return res.status(200).json(new ApiResponse(200, property, "All properties"))

})

// get Property by User ID
const findPropertyByUserId = asyncHandler(async (req: Request, res: Response) => {
  console.log("req.body---------", req.body)
  const { userId } = req.params;
  console.log("userId ---------", userId)
  const properties = await Property.find({ userId: userId })
  .populate('inventory')
  if (!properties) return res.status(400).json(new ApiError(400, "No property found"))
  return res.status(200).json(new ApiResponse(200, properties, "All properties"))

})


export { registerProperty, updateProperty, getAllProperty, findByIdProperty, findPropertyByUserId }
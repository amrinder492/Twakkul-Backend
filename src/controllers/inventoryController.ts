import { Request, Response } from "express";
import asyncHandler from "../utils/asyncHandler.js";
import Property from "../models/propertyModel.js";
import ApiError from "../utils/apiError.js";
import uploadOnCloud from "../utils/cloudSdk.js";
import Inventory from "../models/inventoryModel.js";
import ApiResponse from "../utils/ApiResponse.js";
import { UpdateFieldsType } from "../types.js";
import mongoose from "mongoose";


// create Inventory
const createInventory = asyncHandler(async (req: Request, res: Response) => {   // pending userId
  console.log("req.body---------", req.body)
  console.log("Uploaded files:", req.files);
  const { propertyId, category, floors, quantity, bedrooms, maid, study, type, internalArea, externalArea, totalArea, unitprice, amenities } = req.body

  // const existingUser = await User.findById(userId)
  //  if (!existingUser) return res.status(400).json(new ApiError(400, "User not found"))

  const existingProperty = await Property.findById(propertyId)
  if (!existingProperty) return res.status(400).json(new ApiError(400, "Property not found"))

  // File paths
  const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined
  const floorPlanPath = files?.floorPlan?.[0]?.path || null;
  const threeDVeiwPath = files?.threeDVeiw?.[0]?.path || null;

  const floorPlan = await uploadOnCloud(floorPlanPath as string);
  const threeDVeiw = await uploadOnCloud(threeDVeiwPath as string);

  const inventory = await Inventory.create({
    userId: req?.user?._id,
    propertyId: propertyId,
    category,
    floors,
    quantity,
    bedrooms,
    maid,
    study,
    type,
    amenities,
    size: {
      internalArea,
      externalArea,
      totalArea
    },
    unitprice,
    floorPlan: floorPlan || null,
    threeDVeiw: threeDVeiw || null,
  });

  if (!inventory) {
    return res.status(400).json(new ApiError(400, "Inventory not created"));
  };

  existingProperty.inventory = existingProperty.inventory || []
  existingProperty.inventory.unshift(inventory._id)
  await existingProperty.save();

  return res.status(200).json(new ApiResponse(200, 'Inventory Sucesfuly created'))
});

// Updtae Inventory
const updateInventory = asyncHandler(async (req: Request, res: Response) => {   // pending userId
  const { id } = req.params;
  console.log("req.body---------", req.body)
  console.log("Uploaded files:", req.files);
  const { propertyId, category, floors, quantity, bedrooms, maid, study, type, internalArea, externalArea, totalArea, unitprice, amenities } = req.body

  // const existingUser = await User.findById(userId)
  //  if (!existingUser) return res.status(400).json(new ApiError(400, "User not found"))

  const existingProperty = await Property.findById(propertyId)
  if (!existingProperty) return res.status(400).json(new ApiError(400, "Property not found"))

  // File paths
  const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined
  const floorPlanPath = files?.floorPlan?.[0]?.path || null;
  const threeDVeiwPath = files?.threeDVeiw?.[0]?.path || null;

  const floorPlan = await uploadOnCloud(floorPlanPath as string);
  const threeDVeiw = await uploadOnCloud(threeDVeiwPath as string);

  const updatedInventory: UpdateFieldsType = {};
  if (category) updatedInventory.category = category as string;
  if (floors) updatedInventory.floors = floors as string;
  if (bedrooms) updatedInventory.bedrooms = bedrooms as string;
  if (quantity) updatedInventory.quantity = quantity as string;
  if (maid) updatedInventory.maid = maid as string;
  if (type) updatedInventory.type = type as string;
  if (study) updatedInventory.study = study as string;
  if (amenities) updatedInventory.amenities = amenities as string;
  if (unitprice) updatedInventory.unitprice = unitprice as string;

  if (internalArea || externalArea || totalArea) {
    updatedInventory.size = {};
    if (internalArea) updatedInventory.size.internalArea = internalArea as string;
    if (externalArea) updatedInventory.size.externalArea = externalArea as string;
    if (totalArea) updatedInventory.size.totalArea = totalArea as string;
  };
  if (floorPlan || threeDVeiw) {
    updatedInventory.unitprice = {};
    if (floorPlan) updatedInventory.unitprice.floorPlan = floorPlan as string;
    if (threeDVeiw) updatedInventory.unitprice.threeDVeiw = threeDVeiw as string;
  };

  const inventory = await Inventory.findByIdAndUpdate(
    id, {
    $set: updatedInventory
  }
  );

  if (!inventory) {
    return res.status(400).json(new ApiError(400, "Inventory not Updated"));
  };

  existingProperty.inventory = existingProperty.inventory || []
  existingProperty.inventory.unshift(inventory._id)
  await existingProperty.save();

  return res.status(200).json(new ApiResponse(200, {}, 'Inventory Sucesfuly Updated'))
});

// getAllInventory
const getAllInventory = asyncHandler(async (req: Request, res: Response) => {
  const { propertyId } = req.params;
  const inventory = await Inventory.find({ propertyId })

  if (!inventory) {
    return res.status(400).json(new ApiError(400, "Inventory not found"));
  };
  return res.status(200).json(new ApiResponse(200, inventory, 'Inventory fetched successfully'))
});


// get inevntory by Id
const getInventoryById = asyncHandler(async (req: Request, res: Response) => {
  const { inventoryId } = req.params;
  // console.log(id)
  const inventory = await Inventory.findById(inventoryId)

  if (!inventory) {
    return res.status(400).json(new ApiError(400, "Inventory not found"));
  };

  return res.status(200).json(new ApiResponse(200, inventory, 'Inventory fetched successfully'))
});

export { createInventory, updateInventory, getAllInventory, getInventoryById }
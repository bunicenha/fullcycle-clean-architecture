import { Sequelize } from "sequelize-typescript";
import Product from "../../../domain/product/entity/product";
import ProductModel from "../../../infrastructure/product/repository/sequelize/product.model";
import ProductRepository from "../../../infrastructure/product/repository/sequelize/product.repository";
import UpdateProductUseCase from "./update.product.usecase";

describe("Test update product use case", () => {
  let sequelize: Sequelize;

  beforeEach(async () => {
    sequelize = new Sequelize({
      dialect: "sqlite",
      storage: ":memory:",
      logging: false,
      sync: { force: true },
    });

    await sequelize.addModels([ProductModel]);
    await sequelize.sync();
  });

  afterEach(async () => {
    await sequelize.close();
  });

  it("should update a product", async () => {
    const productRepository = new ProductRepository();
    const usecase = new UpdateProductUseCase(productRepository);

    const product = new Product("123", "Product A", 100);
    await productRepository.create(product);

    const input = {
      id: "123",
      name: "Product Updated",
      price: 200,
    };

    const output = await usecase.execute(input);

    expect(output).toEqual({
      id: "123",
      name: "Product Updated",
      price: 200,
    });

    const productModel = await ProductModel.findOne({ where: { id: "123" } });
    expect(productModel).toBeDefined();
    expect(productModel.name).toBe("Product Updated");
    expect(productModel.price).toBe(200);
  });

  it("should throw an error when product is not found", async () => {
    const productRepository = new ProductRepository();
    const usecase = new UpdateProductUseCase(productRepository);

    const input = {
      id: "non-existent-id",
      name: "Product Updated",
      price: 200,
    };

    await expect(usecase.execute(input)).rejects.toThrow("Product not found");
  });

  it("should throw an error when name is empty", async () => {
    const productRepository = new ProductRepository();
    const usecase = new UpdateProductUseCase(productRepository);

    const product = new Product("123", "Product A", 100);
    await productRepository.create(product);

    const input = {
      id: "123",
      name: "",
      price: 200,
    };

    await expect(usecase.execute(input)).rejects.toThrow("Name is required");
  });

  it("should throw an error when price is less than zero", async () => {
    const productRepository = new ProductRepository();
    const usecase = new UpdateProductUseCase(productRepository);

    const product = new Product("123", "Product A", 100);
    await productRepository.create(product);

    const input = {
      id: "123",
      name: "Product Updated",
      price: -1,
    };

    await expect(usecase.execute(input)).rejects.toThrow(
      "Price must be greater than zero"
    );
  });
});


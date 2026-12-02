import "dotenv/config";
import fs from "fs";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/User.js";
import Category from "../models/Category.js";
import Recipe from "../models/Recipe.js";
import Review from "../models/Review.js";
import Favorite from "../models/Favorite.js";
import MealPlan from "../models/MealPlan.js";
import { slugify } from "../utils/normalize.js";
import { refreshRating } from "../utils/rating.js";

// 72 công thức lấy từ file "Bộ Sưu Tập Công Thức Món Ăn", ảnh nằm ở client/public/recipes/NN.jpg
const data = JSON.parse(
  fs.readFileSync(new URL("./recipes.json", import.meta.url), "utf-8"),
);

const COMMENTS = [
  "Dễ làm, cả nhà đều khen!",
  "Công thức rõ ràng, nấu ra rất ngon.",
  "Mình đã thử, thành công ngay lần đầu.",
  "Hợp khẩu vị, sẽ nấu lại.",
  "Nêm nhẹ tay hơn một chút thì hoàn hảo.",
];

const mondayThisWeek = () => {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d;
};

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all(
    [User, Category, Recipe, Review, Favorite, MealPlan].map((m) =>
      m.deleteMany({}),
    ),
  );

  const hash = (p) => bcrypt.hash(p, 10);
  const [admin, an, binh] = await User.create([
    {
      name: "Quản trị viên",
      email: "admin@example.com",
      passwordHash: await hash("Admin@123"),
      role: "admin",
    },
    {
      name: "Nguyễn An",
      email: "an@example.com",
      passwordHash: await hash("Member@123"),
    },
    {
      name: "Trần Bình",
      email: "binh@example.com",
      passwordHash: await hash("Member@123"),
    },
  ]);
  const authors = [an, binh];

  const groups = ["Món Việt", "Món Tây", "Tráng miệng"];
  const cats = await Category.create(
    groups.map((name) => ({ name, slug: slugify(name) })),
  );
  const catId = Object.fromEntries(cats.map((c) => [c.name, c._id]));

  const recipes = await Recipe.create(
    data.map((d, i) => ({
      author: authors[i % 2]._id,
      category: catId[d.group],
      title: d.title,
      description: d.timeNote
        ? `${d.description} Ghi chú thời gian: ${d.timeNote}.`
        : d.description,
      image: d.image,
      cookTime: d.cookTime,
      difficulty: d.difficulty,
      servings: d.servings,
      servingUnit: d.servingUnit,
      calories: d.calories,
      calorieUnit: d.calorieUnit,
      timeNote: d.timeNote,
      ingredients: d.ingredients,
      steps: d.steps.map((content, k) => ({ order: k + 1, content })),
      status: "approved",
    })),
  );

  // Chỉ khi bật REQUIRE_APPROVAL=true: tạo một công thức chờ duyệt để demo chức năng của admin
  if (process.env.REQUIRE_APPROVAL === "true") {
    await Recipe.create({
      author: binh._id,
      category: catId["Món Việt"],
      title: "Trứng chiên hành (chờ duyệt)",
      description: "Công thức mẫu đang chờ admin duyệt.",
      cookTime: 10,
      difficulty: "easy",
      servings: 2,
      ingredients: [
        { name: "Trứng gà", amount: 3, unit: "quả" },
        { name: "Hành lá", amount: 2, unit: "cây" },
      ],
      steps: [
        { order: 1, content: "Đánh trứng với hành lá, chiên vàng hai mặt." },
      ],
      status: "pending",
    });
  }

  // Đánh giá: mỗi món có 0-2 đánh giá từ người khác tác giả
  const reviews = [];
  const everyone = [admin, an, binh];
  recipes.forEach((r, i) => {
    const others = everyone.filter((u) => String(u._id) !== String(r.author));
    for (let k = 0; k < i % 3; k += 1) {
      reviews.push({
        recipe: r._id,
        user: others[(i + k) % others.length]._id,
        rating: 3 + ((i * 7 + k * 3) % 3),
        comment: COMMENTS[(i + k) % COMMENTS.length],
      });
    }
  });
  await Review.create(reviews);
  await Promise.all(recipes.map((r) => refreshRating(r._id)));

  await Favorite.create([
    { user: an._id, recipe: recipes[0]._id },
    { user: an._id, recipe: recipes[2]._id },
    { user: an._id, recipe: recipes[32]._id },
    { user: binh._id, recipe: recipes[50]._id },
  ]);

  // Thực đơn mẫu của An cho tuần này (3 bữa đầu tuần)
  await MealPlan.create({
    user: an._id,
    weekStart: mondayThisWeek(),
    slots: [
      { day: 0, meal: "breakfast", recipe: recipes[1]._id },
      { day: 0, meal: "lunch", recipe: recipes[22]._id },
      { day: 0, meal: "dinner", recipe: recipes[4]._id },
      { day: 1, meal: "lunch", recipe: recipes[2]._id },
    ],
  });

  console.log(
    `Seed xong: ${recipes.length} công thức, ${reviews.length} đánh giá, 3 loại món.`,
  );
  console.log("Tài khoản demo:");
  console.log("  admin@example.com / Admin@123 (admin)");
  console.log("  an@example.com    / Member@123 (member)");
  console.log("  binh@example.com  / Member@123 (member)");
  await mongoose.disconnect();
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});

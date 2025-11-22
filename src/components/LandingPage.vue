<script setup lang="ts">
</script>
<template>
  <div class="min-h-screen bg-linear-to-br from-blue-50 via-white to-purple-50">
    <!-- Header -->
    <header class="container mx-auto px-6 py-6">
      <nav class="flex items-center justify-between">
        <div class="flex items-center gap-2">
          <div
            class="w-10 h-10 bg-linear-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
            <span class="text-white font-bold text-xl">S</span>
          </div>
          <span class="text-2xl font-bold bg-linear-to-br from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Simple HR
          </span>
        </div>

        <div class="flex gap-3">
          <router-link to="/login" class="px-6 py-2 text-gray-700 hover:text-blue-600 font-medium transition">
            Войти
          </router-link>
          <router-link to="/register"
            class="px-6 py-2 bg-linear-to-br from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition font-medium">
            Регистрация HR
          </router-link>
        </div>
      </nav>
    </header>

    <!-- Hero Section -->
    <section class="container mx-auto px-6 py-20">
      <div class="max-w-4xl mx-auto text-center">
        <h1
          class="text-6xl font-bold mb-6 bg-linear-to-br from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
          AI-Powered Рекрутинг
        </h1>
        <p class="text-xl text-gray-600 mb-8 leading-relaxed">
          Автоматизированная система подбора персонала с использованием
          искусственного интеллекта для оценки кандидатов
        </p>
        <div class="flex gap-4 justify-center">
          <router-link to="/register"
            class="px-8 py-4 bg-linear-to-br from-blue-600 to-purple-600 text-white rounded-xl hover:shadow-2xl transition text-lg font-semibold">
            Начать работу
          </router-link>
          <a href="#features"
            class="px-8 py-4 border-2 border-gray-300 text-gray-700 rounded-xl hover:border-blue-600 hover:text-blue-600 transition text-lg font-semibold">
            Узнать больше
          </a>
        </div>
      </div>
    </section>

    <!-- Features Section -->
    <section id="features" class="container mx-auto px-6 py-20">
      <h2 class="text-4xl font-bold text-center mb-16 text-gray-800">
        Как это работает
      </h2>

      <div class="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
        <!-- Feature 1 -->
        <div class="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition">
          <div class="w-16 h-16 bg-blue-100 rounded-xl flex items-center justify-center mb-6">
            <svg class="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 class="text-2xl font-bold mb-4 text-gray-800">Загрузка резюме</h3>
          <p class="text-gray-600 leading-relaxed">
            HR загружает архив с резюме кандидатов. Система автоматически парсит данные
            с помощью DeepSeek AI и создает профили кандидатов
          </p>
        </div>

        <!-- Feature 2 -->
        <div class="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition">
          <div class="w-16 h-16 bg-purple-100 rounded-xl flex items-center justify-center mb-6">
            <svg class="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 class="text-2xl font-bold mb-4 text-gray-800">Видео-интервью</h3>
          <p class="text-gray-600 leading-relaxed">
            Кандидаты проходят автоматизированное видео-интервью.
            Система записывает ответы и транскрибирует речь с помощью Whisper
          </p>
        </div>

        <!-- Feature 3 -->
        <div class="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition">
          <div class="w-16 h-16 bg-pink-100 rounded-xl flex items-center justify-center mb-6">
            <svg class="w-8 h-8 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h3 class="text-2xl font-bold mb-4 text-gray-800">AI Оценка</h3>
          <p class="text-gray-600 leading-relaxed">
            DeepSeek анализирует ответы и выставляет оценки soft skills и confidence.
            HR получает детальные отчеты по каждому кандидату
          </p>
        </div>
      </div>
    </section>

    <!-- Benefits Section -->
    <section class="bg-white py-20">
      <div class="container mx-auto px-6">
        <h2 class="text-4xl font-bold text-center mb-16 text-gray-800">
          Преимущества Simple HR
        </h2>

        <div class="grid md:grid-cols-2 gap-12 max-w-5xl mx-auto">
          <div class="flex gap-4">
            <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center shrink-0">
              <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <h3 class="text-xl font-bold mb-2 text-gray-800">Автоматизация</h3>
              <p class="text-gray-600">Экономьте до 70% времени на первичном отборе кандидатов</p>
            </div>
          </div>

          <div class="flex gap-4">
            <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
              <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h3 class="text-xl font-bold mb-2 text-gray-800">Объективность</h3>
              <p class="text-gray-600">AI оценивает всех кандидатов по единым критериям</p>
            </div>
          </div>

          <div class="flex gap-4">
            <div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center shrink-0">
              <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h3 class="text-xl font-bold mb-2 text-gray-800">Скорость</h3>
              <p class="text-gray-600">Обработка сотен резюме за считанные минуты</p>
            </div>
          </div>

          <div class="flex gap-4">
            <div class="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center shrink-0">
              <svg class="w-6 h-6 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h3 class="text-xl font-bold mb-2 text-gray-800">Качество</h3>
              <p class="text-gray-600">Детальный анализ компетенций каждого кандидата</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="container mx-auto px-6 py-20">
      <div
        class="max-w-4xl mx-auto text-center bg-linear-to-br from-blue-600 to-purple-600 rounded-3xl p-12 text-white">
        <h2 class="text-4xl font-bold mb-6">
          Готовы начать?
        </h2>
        <p class="text-xl mb-8 opacity-90">
          Присоединяйтесь к современному подходу в рекрутинге
        </p>
        <router-link to="/register"
          class="inline-block px-8 py-4 bg-white text-blue-600 rounded-xl hover:shadow-2xl transition text-lg font-semibold">
          Зарегистрироваться как HR
        </router-link>
      </div>
    </section>

    <!-- Footer -->
    <footer class="bg-gray-900 text-white py-12">
      <div class="container mx-auto px-6 text-center">
        <div class="flex items-center justify-center gap-2 mb-4">
          <div class="w-8 h-8 bg-linear-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
            <span class="text-white font-bold">S</span>
          </div>
          <span class="text-xl font-bold">Simple HR</span>
        </div>
        <p class="text-gray-400">
          AI-Powered система автоматизированного рекрутинга
        </p>
        <p class="text-gray-500 text-sm mt-4">
          © 2025 Simple HR. Лабораторная работа №3
        </p>
      </div>
    </footer>
  </div>
</template>


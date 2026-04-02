// Инициализируем холст
const canvas = document.getElementById('myCanvas');	
const ctx = canvas.getContext('2d');
const img = new Image();

// Константы
const MAX = 50;
const STEP = 20;

// Надписи
const start_text = "Xonix";

const start_text1r = "Правила игры:";
const start_text2r = "Отрезайте от черного квадрата куски для достижения победного минимума в заданное время.";
const start_text3r = "Следите за тем, чтобы не заехать на собственную линию разреза или чтобы ее не коснулся шарик.";
const start_text4r = "Стрелки - управление, Space - пауза, Escape - выход из программы.";
const start_text5r = "Кликните внутри прямоугольника или нажмите любую клавишу для начала игры.";

const start_text1e = "Rules:";
const start_text2e = "Cut pieces from the black square to achieve the winning minimum in the given time.";
const start_text3e = "Make sure not to drive onto your own cut line or that the ball doesn't touch it.";
const start_text4e = "Arrows - control, Space - pause, Escape - exit the program.";
const start_text5e = "Click mouse inside rectangle or press any key to start game.";

const Stats1 = "Осталось времени (Time left):";
const Stats2 = "Общее количество ячеек (Total number of cells):";
const Stats3 = "Победный минимум (Winning minimum):";
const text_win_r = "Вы выиграли! Нажмите Escape или F5 для выхода из программы.";
const text_lose_r = "Вы проиграли! Нажмите Escape или F5 для выхода из программы.";
const text_win_e = "You win! Press Escape or F5 to exit the program.";
const text_lose_e = "You lose! Press Escape or F5 to exit the program.";

// Инициализируем массив
let FIELD = Array.from({ length: MAX }, (_, i) => Array.from({ length: MAX }, (_, j) => j + 1 + i * MAX) );	

// Объявляем переменные
let start = 0, X, Y, BALL_X, BALL_Y, Up, Down, Right, Left, cut_started;
let Pause, End_game, Win_condition, Lose_condition, Total_cells, Min_cells, Time_left, Ball_vector;

// Первоначальные значения переменных
function SET_VARIABLES() {
	X = 0;
	Y = 0;
	BALL_X = 20;
	BALL_Y = 10;
	Up = 0;
	Down = 0;
	Right = 0;
	Left = 0;
	cut_started = 0;
	Pause = 0;
	End_game = 0;
	Win_condition = 0;
	Lose_condition = 0;
	Total_cells = 0;
	Min_cells = 300;
	Time_left = 900;
	Ball_vector = 1; // 1 - вправо-вверх, 2 - вправо-вниз, 3 - влево-вниз, 4 - влево-вверх
}

// Загружаем картинку 
function LOAD_PICTURE() {
	img.src = "pic.jpg";
}	

// Заполняем поле
function FILL_FIELD() {
	let i, j;
	for (i = 0; i < MAX; i++) {
		for (j = 0; j < MAX; j++) {
			if (i == 0 || i == MAX - 1) FIELD[i][j] = 0;
			if (j == 0 || j == MAX - 1) FIELD[i][j] = 0;
			if (i != 0 && i < MAX - 1 && j != 0 && j < MAX - 1) {
				FIELD[i][j] = 1;
				Total_cells++;
			}
		}
	}
}

// Отрезаем область методом числовой волны
function CUT_AREA() {
	let i, j, changes = 0;

	// Ищем положение шарика, запускаем от него волну 
	FIELD[BALL_X][BALL_Y] = 99;
	for (i = 1; i < MAX - 1; i++) {
		for (j = 1; j < MAX - 1; j++) {
			if (FIELD[i][j] == 99) {
				if (FIELD[i - 1][j - 1] == 1) FIELD[i - 1][j - 1] = 3;
				if (FIELD[i][j - 1] == 1) FIELD[i][j - 1] = 3;
				if (FIELD[i + 1][j - 1] == 1) FIELD[i + 1][j - 1] = 3;
				if (FIELD[i + 1][j] == 1) FIELD[i + 1][j] = 3;
				if (FIELD[i + 1][j + 1] == 1) FIELD[i + 1][j + 1] = 3;
				if (FIELD[i][j + 1] == 1) FIELD[i][j + 1] = 3;
				if (FIELD[i - 1][j + 1] == 1) FIELD[i - 1][j + 1] = 3;
				if (FIELD[i - 1][j] == 1) FIELD[i - 1][j] = 3;
			}
		}
	}
	
	// Достраиваем волну
	while (true) {
		changes = 0;
		for (i = 1; i < MAX - 1; i++) {
			for (j = 1; j < MAX - 1; j++) {
				if (FIELD[i][j] == 1) {
					if (FIELD[i][j - 1] == 3) {
						FIELD[i][j] = 3;
						changes = 1;
					}
					if (FIELD[i + 1][j] == 3) {
						FIELD[i][j] = 3;
						changes = 1;
					}
					if (FIELD[i][j + 1] == 3) {
						FIELD[i][j] = 3;
						changes = 1;
					}
					if (FIELD[i - 1][j] == 3) {
						FIELD[i][j] = 3;
						changes = 1;
					}
				}
			}
		}
		if (changes == 0) break;
	}
	
	// Вырезаем не захваченный волной кусок
	for (i = 1; i < MAX - 1; i++) {
		for (j = 1; j < MAX - 1; j++) {
			if (FIELD[i][j] == 1 || FIELD[i][j] == 2) FIELD[i][j] = 0;
		}
	}
	
	// Убираем область выделения
	for (i = 1; i < MAX - 1; i++) {
		for (j = 1; j < MAX - 1; j++) {
			if (FIELD[i][j] == 3) FIELD[i][j] = 1;
		}
	}
	FIELD[BALL_X][BALL_Y] = 1;
	
	// Посчитаем количество черных ячеек
	Total_cells = 0;
	for (i = 1; i < MAX - 1; i++) {
		for (j = 1; j < MAX - 1; j++) {
			if (FIELD[i][j] == 1) Total_cells++;
		}
	}
	// Проверим условие победы
	if (Total_cells <= Min_cells) {
		Win_condition = 1;
		End_game = 1;
	}
}

// Движение шарика
function MOVING_BALL() {
	let finish = 0;

	// Шарик летит вправо-вверх
	if (Ball_vector == 1 && FIELD[BALL_X + 1][BALL_Y - 1] == 1 && finish == 0) {
		BALL_X++;
		BALL_Y--;
		finish = 1;
	}	
	if (Ball_vector == 1 && FIELD[BALL_X + 1][BALL_Y] == 1 && FIELD[BALL_X][BALL_Y - 1] == 0 && finish == 0) {
		Ball_vector = 2;
		BALL_X++;
		BALL_Y++;
		finish = 1;
	}
	if (Ball_vector == 1 && FIELD[BALL_X + 1][BALL_Y] == 0 && FIELD[BALL_X][BALL_Y - 1] == 1 && finish == 0) {
		Ball_vector = 4;
		BALL_X--;
		BALL_Y--;
		finish = 1;
	}	
	if (Ball_vector == 1 && FIELD[BALL_X + 1][BALL_Y - 1] == 0 && finish == 0) {
		Ball_vector = 3;
		BALL_X--;
		BALL_Y++;
		finish = 1;
	}

	// Шарик летит вправо-вниз
	if (Ball_vector == 2 && FIELD[BALL_X + 1][BALL_Y + 1] == 1 && finish == 0) {
		BALL_X++;
		BALL_Y++;
		finish = 1;
	}	
	if (Ball_vector == 2 && FIELD[BALL_X + 1][BALL_Y] == 1 && FIELD[BALL_X][BALL_Y + 1] == 0 && finish == 0) {
		Ball_vector = 1;
		BALL_X++;
		BALL_Y--;
		finish = 1;
	}
	if (Ball_vector == 2 && FIELD[BALL_X + 1][BALL_Y] == 0 && FIELD[BALL_X][BALL_Y + 1] == 1 && finish == 0) {
		Ball_vector = 3;
		BALL_X--;
		BALL_Y++;
		finish = 1;
	}	
	if (Ball_vector == 2 && FIELD[BALL_X + 1][BALL_Y + 1] == 0 && finish == 0) {
		Ball_vector = 4;
		BALL_X--;
		BALL_Y--;
		finish = 1;
	}

	// Шарик летит влево-вниз
	if (Ball_vector == 3 && FIELD[BALL_X - 1][BALL_Y + 1] == 1 && finish == 0) {
		BALL_X--;
		BALL_Y++;
		finish = 1;
	}
	if (Ball_vector == 3 && FIELD[BALL_X - 1][BALL_Y] == 1 && FIELD[BALL_X][BALL_Y + 1] == 0 && finish == 0) {
		Ball_vector = 4;
		BALL_X--;
		BALL_Y--;
		finish = 1;
	}
	if (Ball_vector == 3 && FIELD[BALL_X - 1][BALL_Y] == 0 && FIELD[BALL_X][BALL_Y + 1] == 1 && finish == 0) {
		Ball_vector = 2;
		BALL_X++;
		BALL_Y++;
		finish = 1;
	}	
	if (Ball_vector == 3 && FIELD[BALL_X - 1][BALL_Y + 1] == 0 && finish == 0) {
		Ball_vector = 1;
		BALL_X++;
		BALL_Y--;
		finish = 1;
	}

	// Шарик летит влево-вверх
	if (Ball_vector == 4 && FIELD[BALL_X - 1][BALL_Y - 1] == 1 && finish == 0) {
		BALL_X--;
		BALL_Y--;
		finish = 1;
	}	
	if (Ball_vector == 4 && FIELD[BALL_X - 1][BALL_Y] == 1 && FIELD[BALL_X][BALL_Y - 1] == 0 && finish == 0) {
		Ball_vector = 3;
		BALL_X--;
		BALL_Y++;
		finish = 1;
	}
	if (Ball_vector == 4 && FIELD[BALL_X - 1][BALL_Y] == 0 && FIELD[BALL_X][BALL_Y - 1] == 1 && finish == 0) {
		Ball_vector = 1;
		BALL_X++;
		BALL_Y--;
		finish = 1;
	}	
	if (Ball_vector == 4 && FIELD[BALL_X - 1][BALL_Y - 1] == 0 && finish == 0) {
		Ball_vector = 3;
		BALL_X++;
		BALL_Y++;
		finish = 1;
	}

	// Проверим условие поражения
	if (Ball_vector == 1) {
		if (FIELD[BALL_X + 1][BALL_Y - 1] == 2 || FIELD[BALL_X][BALL_Y - 1] == 2 || FIELD[BALL_X + 1][BALL_Y] == 2) {
			Lose_condition = 1;
			End_game = 1;
		}
	}
	if (Ball_vector == 2) {
		if (FIELD[BALL_X + 1][BALL_Y + 1] == 2 || FIELD[BALL_X][BALL_Y + 1] == 2 || FIELD[BALL_X + 1][BALL_Y] == 2) {
			Lose_condition = 1;
			End_game = 1;
		}
	}
	if (Ball_vector == 3) {
		if (FIELD[BALL_X - 1][BALL_Y + 1] == 2 || FIELD[BALL_X][BALL_Y + 1] == 2 || FIELD[BALL_X - 1][BALL_Y] == 2) {
			Lose_condition = 1;
			End_game = 1;
		}
	}
	if (Ball_vector == 4) {
		if (FIELD[BALL_X - 1][BALL_Y - 1] == 2 || FIELD[BALL_X][BALL_Y - 1] == 2 || FIELD[BALL_X - 1][BALL_Y] == 2) {
			Lose_condition = 1;
			End_game = 1;
		}
	}
}

// Движение игрока
function MOVING_PLAYER() {
	let finish = 0;

	if (Up == 1) {
		if (Y > 0 && finish == 0) {
			Y--;
			finish = 1;
		}
		if (Y == 0 && finish == 0) {
			Up = 0;
			finish = 1;
		}
	}

	if (Down == 1) {
		if (Y < MAX - 1 && finish == 0) {
			Y++;
			finish = 1;
		}
		if (Y == MAX - 1 && finish == 0) {
			Down = 0;
			finish = 1;
		}
	}

	if (Left == 1) {
		if (X > 0 && finish == 0) {
			X--;
			finish = 1;
		}
		if (X == 0 && finish == 0) {
			Left = 0;
			finish = 1;
		}
	}

	if (Right == 1) {
		if (X < MAX - 1 && finish == 0) {
			X++;
			finish = 1;
		}
		if (X == MAX - 1 && finish == 0) {
			Right = 0;
			finish = 1;
		}
	}
	
	if (finish == 1 && FIELD[X][Y] == 1) {
		FIELD[X][Y] = 2;
		cut_started = 1;
	}
	
	if (finish == 1 && FIELD[X][Y] == 0 && cut_started == 1) {
		CUT_AREA();
		cut_started = 0;
	}

	// Проверим условие поражения
	if (Up == 1 && FIELD[X][Y - 1] == 2) {
		Lose_condition = 1;
		End_game = 1;
	}
	if (Down == 1 && FIELD[X][Y + 1] == 2) {
		Lose_condition = 1;
		End_game = 1;
	}
	if (Left == 1 && FIELD[X - 1][Y] == 2) {
		Lose_condition = 1;
		End_game = 1;
	}
	if (Right == 1 && FIELD[X + 1][Y] == 2) {
		Lose_condition = 1;
		End_game = 1;
	}
}

// Отсчет времени
function REDUCE_TIME() {
	Time_left--;

	// Проверим условие поражения
	if (Time_left < 10) {
		Lose_condition = 1;
		End_game = 1;
	}
}

// Функция отрисовки холста
function DRAW_SCREEN() {
	let i, j;
	
	if (start == 0) {
		SET_VARIABLES();
		FILL_FIELD();
		LOAD_PICTURE();
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		ctx.font = '46px Tahoma';
		ctx.fillStyle = "#000000";
		ctx.fillText(start_text, 450, canvas.height / 2 - 100);
		ctx.font = '20px Tahoma';
		ctx.fillText(start_text1r, 20, canvas.height / 2 - 20);
		ctx.fillText(start_text2r, 20, canvas.height / 2 + 10);
		ctx.fillText(start_text3r, 20, canvas.height / 2 + 40);
		ctx.fillText(start_text4r, 20, canvas.height / 2 + 70);
		ctx.fillText(start_text5r, 20, canvas.height / 2 + 100);
		ctx.fillText(start_text1e, 20, canvas.height / 2 + 160);
		ctx.fillText(start_text2e, 20, canvas.height / 2 + 190);
		ctx.fillText(start_text3e, 20, canvas.height / 2 + 220);
		ctx.fillText(start_text4e, 20, canvas.height / 2 + 250);
		ctx.fillText(start_text5e, 20, canvas.height / 2 + 280);
	}
	
	if (start == 1) {
		// Движение шарика, игрока и отсчет времени
		if (Pause == 0 && End_game == 0) {
			MOVING_BALL();
			MOVING_PLAYER();
			REDUCE_TIME();
		}
		
		// Рисуем поле
		ctx.strokeStyle = "#000000";
		ctx.lineWidth = 3;	
		ctx.beginPath();			
		ctx.moveTo(0, 1000);
		ctx.lineTo(1000, 1000);
		ctx.stroke();		
		ctx.drawImage(img, 0, 0, 1000, 1000);
		ctx.fillStyle = 'white';
		ctx.fillRect(0, 1001, canvas.width, canvas.height - 1000);
		
		for (i = 0; i < MAX; i++) {
			for (j = 0; j < MAX; j++) {
				if (FIELD[i][j] == 0) continue;
				if (FIELD[i][j] == 1 || FIELD[i][j] == 99) {
					ctx.fillStyle = 'black';
					ctx.fillRect(i * STEP, j * STEP, STEP, STEP);
				}
				if (FIELD[i][j] == 2) {
					ctx.fillStyle = 'magenta';
					ctx.fillRect(i * STEP, j * STEP, STEP, STEP);
				}
			}
		}
		
		// Рисуем квадратик пользователя
		ctx.strokeStyle = 'red';
		ctx.lineWidth = 3;
		ctx.strokeRect(X * STEP, Y * STEP, STEP, STEP);
		
		// Рисуем кружочек
		ctx.fillStyle = 'white';
		ctx.beginPath();
		ctx.arc(Math.trunc(BALL_X * STEP + STEP / 2), Math.trunc(BALL_Y * STEP + STEP / 2), Math.trunc(STEP / 2), 0, (Math.PI * 2), true);
		ctx.fill();

		// Текстовые надписи		
		ctx.font = '30px Tahoma';
		if (Win_condition == 1) {
			ctx.fillStyle = "#00ff00";
			ctx.fillText(text_win_r, 20, 1040);
			ctx.fillText(text_win_e, 20, 1080);
			ctx.drawImage(img, 0, 0, 1000, 1000);
		}
		
		if (Win_condition == 0 && Lose_condition == 1) {
			ctx.fillStyle = "#ff0000";
			ctx.fillText(text_lose_r, 20, 1040);
			ctx.fillText(text_lose_e, 20, 1080);
		}
		
		if (Win_condition == 0 && Lose_condition == 0) {
			ctx.font = '24px Tahoma';
			ctx.fillStyle = "#000000";
			
			ctx.fillText(Stats1, 20, 1030);
			ctx.fillText(Math.trunc(Time_left / 10), 580, 1030);

			ctx.fillText(Stats2, 20, 1060);
			ctx.fillText(Total_cells, 580, 1060);

			ctx.fillText(Stats3, 20, 1090);
			ctx.fillText(Min_cells, 580, 1090);
		}		
	}
	
}

// Обработчик нажатия левой кнопки мыши	
canvas.addEventListener('click', function(event) {
	if (start == 0) start = 1;
})

// Обработчик нажатия клавиши
document.addEventListener('keydown', (event) => {	
	if (start == 1) {
		Up = 0;
		Down = 0;
		Right = 0;
		Left = 0;
		if (event.key === 'ArrowUp') {
			switch (Down) {
				case 0:
					Up = 1;
					break;
				case 1:
					Down = 0;
					break;
			}
		}
		if (event.key === 'ArrowDown') {
			switch (Up) {
				case 0:
					Down = 1;
					break;
				case 1:
					Up = 0;
					break;
			}
		}
		if (event.key === 'ArrowRight') {
			switch (Left) {
				case 0:
					Right = 1;
					break;
				case 1:
					Left = 0;
					break;
			}
		}
		if (event.key === 'ArrowLeft') {
			switch (Right) {
				case 0:
					Left = 1;
					break;
				case 1:
					Right = 0;
					break;
			}
		}
		if (event.key === ' ') {
			switch (Pause) {
				case 0:
					Pause = 1;
					break;
				case 1:
					Pause = 0;
					break;
			}
		}
	}	
	if (start == 0) start = 1;
	if (event.key === 'Escape') {
		start = 0;
	}
});

// Вызываем функцию отрисовки холста и зацикливаем ее с интервалом 100 мс
setInterval(() => DRAW_SCREEN(), 100)
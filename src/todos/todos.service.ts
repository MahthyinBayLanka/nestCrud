import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Todo } from './entities/todo.entity';
import { Repository } from 'typeorm';

@Injectable()
export class TodosService {
  constructor(
    @InjectRepository(Todo) 
    private readonly todoRepository: Repository<Todo>
  ) {}

  async create(dto: CreateTodoDto): Promise<Todo> {
    try {
      const todo = this.todoRepository.create(dto);
      return await this.todoRepository.save(todo);
    } catch (error) {
      throw new Error(`Failed to create todo: ${error.message}`);
    }
  }

  async findAll(): Promise<Todo[]> {
    try {
      return await this.todoRepository.find({
        order: { id: 'DESC' }
      });
    } catch (error) {
      throw new Error(`Failed to fetch todos: ${error.message}`);
    }
  }

  async findOne(id: number): Promise<Todo> {
    try {
      const todo = await this.todoRepository.findOneBy({ id });
      if (!todo) {
        throw new NotFoundException(`Todo with ID ${id} not found`);
      }
      return todo;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Failed to fetch todo: ${error.message}`);
    }
  }

  async update(id: number, dto: UpdateTodoDto): Promise<Todo> {
    try {
      await this.findOne(id);
      await this.todoRepository.update(id, dto);
      
      // FIXED: Handle potential null return
      const updatedTodo = await this.todoRepository.findOneBy({ id });
      if (!updatedTodo) {
        throw new NotFoundException(`Todo with ID ${id} not found after update`);
      }
      return updatedTodo;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Failed to update todo: ${error.message}`);
    }
  }

  async remove(id: number): Promise<{ deleted: boolean; message: string }> {
    try {
      await this.findOne(id);
      const result = await this.todoRepository.delete(id);
      
      if (result.affected === 0) {
        throw new NotFoundException(`Todo with ID ${id} not found`);
      }
      
      return { 
        deleted: true, 
        message: `Todo with ID ${id} successfully deleted` 
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Failed to delete todo: ${error.message}`);
    }
  }

  async findByCompleted(completed: boolean): Promise<Todo[]> {
    try {
      return await this.todoRepository.find({
        where: { completed },
        order: { id: 'DESC' }
      });
    } catch (error) {
      throw new Error(`Failed to fetch todos by completion status: ${error.message}`);
    }
  }

  async toggleComplete(id: number): Promise<Todo> {
    try {
      const todo = await this.findOne(id);
      todo.completed = !todo.completed;
      return await this.todoRepository.save(todo);
    } catch (error) {
      throw new Error(`Failed to toggle todo completion: ${error.message}`);
    }
  }

  async count(): Promise<number> {
    try {
      return await this.todoRepository.count();
    } catch (error) {
      throw new Error(`Failed to count todos: ${error.message}`);
    }
  }
}
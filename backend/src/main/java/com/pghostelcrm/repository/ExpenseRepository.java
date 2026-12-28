package com.pghostelcrm.repository;
import com.pghostelcrm.model.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
public interface ExpenseRepository extends JpaRepository<Expense,Long> {}

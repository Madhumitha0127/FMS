package com.example.mysample.api;

public interface ApiCallback<T> {
    void onSuccess(T response);
    void onError(String error);
}
